const { Op } = require('sequelize');
const sequelize = require('../config/database');
const User = require('../models/User');
const Department = require('../models/Department');
const KpiAssignment = require('../models/KpiAssignment');
const KpiItem = require('../models/KpiItem');
const { KPI_STATUS } = require('../config/constants');
const { NotFoundError, ForbiddenError } = require('../utils/errors');
const { createAuditLog } = require('../middleware/auditLogger');
const { findPlanForEmployee, applyPlanToAssignment, convertUncommittedAssignmentsOnDepartmentChange } = require('./kpiPlan.service');
const { getFinancialYear, getQuarterFromMonth } = require('../utils/quarterHelper');

const userIncludes = [
  { model: Department, as: 'department', attributes: ['id', 'name', 'code'] },
  { model: User, as: 'manager', attributes: ['id', 'name', 'employeeCode', 'email'] },
];

const getUsers = async (query = {}) => {
  const { page = 1, limit = 20, search, department, role, isActive } = query;
  const where = {};

  if (search) {
    const matchingManagers = await User.findAll({
      where: { name: { [Op.like]: `%${search}%` } },
      attributes: ['id'],
    });
    const managerIds = matchingManagers.map((m) => m.id);

    const or = [
      { name: { [Op.like]: `%${search}%` } },
      { employeeCode: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
    ];
    if (managerIds.length) {
      or.push({ managerId: { [Op.in]: managerIds } });
    }
    where[Op.or] = or;
  }
  if (department) where.departmentId = department;
  if (role) where.role = role;
  if (isActive !== undefined) where.isActive = isActive === 'true';

  const total = await User.count({ where });
  const users = await User.findAll({
    where,
    attributes: { exclude: ['passwordHash'] },
    include: userIncludes,
    order: [['name', 'ASC']],
    offset: (page - 1) * limit,
    limit: Number(limit),
  });

  return {
    users,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / limit),
    },
  };
};

// Roles allowed to look up any colleague's record
const DIRECTORY_ROLES = ['admin', 'hr_admin', 'manager', 'senior_manager', 'sales_director', 'md', 'director', 'final_approver'];

/**
 * Fetch one user.
 *
 * `requester` scopes the lookup: a plain employee may only read their own
 * record, or their own manager's. Without this an employee could enumerate the
 * whole directory — name, email, phone, designation and reporting line — by
 * walking UUIDs against this endpoint.
 */
const getUserById = async (id, requester) => {
  const user = await User.findByPk(id, {
    attributes: { exclude: ['passwordHash'] },
    include: userIncludes,
  });
  if (!user) throw new NotFoundError('User');

  if (requester && !DIRECTORY_ROLES.includes(requester.role)) {
    const isSelf = String(user.id) === String(requester._id);
    const isOwnManager = String(requester.managerId || '') === String(user.id);
    if (!isSelf && !isOwnManager) {
      throw new ForbiddenError('You can only view your own profile');
    }
  }

  return user;
};

const mapCreateBody = (data) => {
  // `password` is accepted and discarded — sign-in is email-OTP only, so new
  // users are created without any password at all (see migration 013).
  const { department, manager, password, passwordHash, ...rest } = data;
  return {
    ...rest,
    email: data.email?.toLowerCase?.() || data.email,
    employeeCode: data.employeeCode?.toUpperCase?.() || data.employeeCode,
    departmentId: department || null,
    managerId: manager || null,
    passwordHash: null,
    mustChangePassword: false,
  };
};

const autoSyncKpiForNewEmployee = async (employee, createdBy) => {
  try {
    if (!employee.departmentId || !employee.kpiReviewApplicable) return;
    const fy = getFinancialYear(new Date());
    const plan = await findPlanForEmployee(employee, fy);
    if (!plan || !plan.isPublished) return;

    const months = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
    const totalWeightage = Math.round(
      (plan.items || []).reduce((s, i) => s + parseFloat(i.monthlyWeightage || 0), 0)
    );

    for (const month of months) {
      const exists = await KpiAssignment.findOne({
        where: { employeeId: employee.id, financialYear: fy, month },
      });
      if (exists) continue; // preserve existing — never overwrite

      const assignment = await KpiAssignment.create({
        financialYear: fy,
        month,
        quarter: getQuarterFromMonth(month),
        employeeId: employee.id,
        departmentId: employee.departmentId || null,
        managerId: employee.managerId || createdBy,
        createdById: createdBy,
        status: KPI_STATUS.ASSIGNED,
        totalWeightage,
      });

      await applyPlanToAssignment(plan, assignment.id, null);
    }
  } catch (err) {
    console.error('[autoSyncKpi] failed for new employee:', err.message);
  }
};

const createUser = async (data, createdBy) => {
  const user = await User.create(mapCreateBody(data));

  await createAuditLog({
    entityType: 'user',
    entityId: user.id,
    action: 'created',
    changedBy: createdBy,
    newValue: { employeeCode: user.employeeCode, name: user.name, role: user.role },
  });

  const full = await User.findByPk(user.id, {
    attributes: { exclude: ['passwordHash'] },
    include: userIncludes,
  });

  // Fire-and-forget: auto-create KPI assignments if a published plan exists for this employee
  autoSyncKpiForNewEmployee(full.get({ plain: true }), createdBy).catch(() => {});

  return full.get({ plain: true });
};

const updateUser = async (id, data, updatedBy) => {
  const user = await User.findByPk(id);
  if (!user) throw new NotFoundError('User');

  const oldValue = {
    name: user.name,
    email: user.email,
    role: user.role,
    departmentId: user.departmentId,
    managerId: user.managerId,
    isActive: user.isActive,
  };

  const patch = { ...data };
  // Passwords no longer exist — drop any that a stale client still sends so they
  // can never be written to the row or leak into the audit log below.
  delete patch.password;
  delete patch.passwordHash;
  delete patch.mustChangePassword;
  if (patch.department !== undefined) {
    patch.departmentId = patch.department;
    delete patch.department;
  }
  if (patch.manager !== undefined) {
    patch.managerId = patch.manager;
    delete patch.manager;
  }
  if (patch.email) patch.email = patch.email.toLowerCase();

  const wasActive = oldValue.isActive;
  const isBeingDeactivated = wasActive && patch.isActive === false;
  const isBeingReactivated = !wasActive && patch.isActive === true;
  const hasManagerChanged = patch.managerId !== undefined && String(oldValue.managerId || '') !== String(patch.managerId || '');
  const hasDepartmentChanged = patch.departmentId !== undefined && String(oldValue.departmentId || '') !== String(patch.departmentId || '');

  if (isBeingDeactivated) {
    patch.kpiReviewApplicable = false;
  }

  Object.assign(user, patch);
  await user.save();

  // Department transfer — swap NOT-YET-COMMITTED months onto the new
  // department's KPI plan; already-committed months are left completely
  // untouched (they keep their original department's items/deadlines/scoring
  // forever, via the KpiAssignment.departmentId snapshot).
  if (hasDepartmentChanged) {
    const { converted, skippedNoPlan } = user.departmentId
      ? await convertUncommittedAssignmentsOnDepartmentChange(user, user.departmentId, updatedBy)
      : { converted: [], skippedNoPlan: [] };

    const stillOpenOldDeptCount = await KpiAssignment.count({
      where: {
        employeeId: user.id,
        departmentId: oldValue.departmentId || null,
        status: { [Op.notIn]: [KPI_STATUS.FINAL_APPROVED, KPI_STATUS.LOCKED] },
      },
    });

    await createAuditLog({
      entityType: 'user',
      entityId: user.id,
      action: 'department_changed',
      changedBy: updatedBy,
      oldValue: { departmentId: oldValue.departmentId || null },
      newValue: {
        departmentId: user.departmentId || null,
        convertedToNewDeptMonths: converted,
        skippedNoPlanMonths: skippedNoPlan,
        stillOpenUnderOldDepartment: stillOpenOldDeptCount,
      },
    });
  }

  if (hasManagerChanged) {
    // Scoped to the employee's CURRENT department snapshot when it also just
    // changed — her old department's still-open/committed assignments keep
    // their original manager, who has the context to finish reviewing them.
    // (When only the manager changes, this condition is simply always true
    // for every one of her assignments, same as before.)
    const managerReassignWhere = { employeeId: user.id };
    if (hasDepartmentChanged) managerReassignWhere.departmentId = user.departmentId || null;

    const [reassignedCount] = await KpiAssignment.update(
      { managerId: user.managerId || null },
      { where: managerReassignWhere }
    );
    await createAuditLog({
      entityType: 'user',
      entityId: user.id,
      action: 'manager_changed',
      changedBy: updatedBy,
      oldValue: { managerId: oldValue.managerId || null },
      newValue: { managerId: user.managerId || null, reassignedOpenAssignments: reassignedCount },
    });
  }

  if (isBeingDeactivated) {
    const openStatuses = [
      KPI_STATUS.DRAFT,
      KPI_STATUS.ASSIGNED,
      KPI_STATUS.COMMITMENT_SUBMITTED,
      KPI_STATUS.COMMITMENT_APPROVED,
      KPI_STATUS.EMPLOYEE_SUBMITTED,
      KPI_STATUS.MANAGER_REVIEWED,
      KPI_STATUS.FINAL_REVIEWED,
    ];
    const now = new Date();
    const [affected] = await KpiAssignment.update(
      { status: KPI_STATUS.LOCKED, isLocked: true, lockedAt: now, lockedById: updatedBy },
      { where: { employeeId: user.id, status: { [Op.in]: openStatuses } } }
    );
    if (affected > 0) {
      await createAuditLog({
        entityType: 'kpi_assignment',
        entityId: user.id,
        action: 'bulk_locked_on_exit',
        changedBy: updatedBy,
        oldValue: { openAssignments: affected },
        newValue: { status: 'locked', reason: 'Employee deactivated' },
      });
    }
  }

  if (isBeingReactivated) {
    // Unlock assignments that were bulk-locked on deactivation (lockedAt IS NULL = old bug, or lockedById matches)
    // Only unlock assignments that have no real admin lock (i.e. locked via deactivation, not manually)
    const [unlocked] = await KpiAssignment.update(
      { status: KPI_STATUS.ASSIGNED, isLocked: false, lockedAt: null, lockedById: null },
      {
        where: {
          employeeId: user.id,
          status: KPI_STATUS.LOCKED,
          [Op.or]: [
            { lockedAt: null },           // old records locked before this fix
            { lockedById: updatedBy },    // locked by an admin (deactivation path)
          ],
        },
      }
    );
    if (unlocked > 0) {
      await createAuditLog({
        entityType: 'kpi_assignment',
        entityId: user.id,
        action: 'bulk_unlocked_on_reactivation',
        changedBy: updatedBy,
        oldValue: { lockedAssignments: unlocked },
        newValue: { status: 'assigned', reason: 'Employee reactivated' },
      });
    }
  }

  await createAuditLog({
    entityType: 'user',
    entityId: user.id,
    action: 'updated',
    changedBy: updatedBy,
    oldValue,
    // `patch` is the sanitised payload — never `data`, which may still carry
    // secrets sent by an old client that we must not persist to the audit trail.
    newValue: patch,
  });

  const full = await User.findByPk(user.id, {
    attributes: { exclude: ['passwordHash'] },
    include: userIncludes,
  });
  return full.get({ plain: true });
};

const getTeamByManager = async (managerId) => {
  return User.findAll({
    where: { managerId, isActive: true },
    attributes: { exclude: ['passwordHash'] },
    include: [{ model: Department, as: 'department', attributes: ['id', 'name', 'code'] }],
    order: [['name', 'ASC']],
  });
};

const getDistinctDesignations = async () => {
  const [rows] = await sequelize.query(
    `SELECT DISTINCT role FROM users
     WHERE role IS NOT NULL AND role != '' AND isActive = 1
     ORDER BY role ASC`
  );
  return rows.map((r) => r.role).filter(Boolean);
};

module.exports = { getUsers, getUserById, createUser, updateUser, getTeamByManager, getDistinctDesignations };
