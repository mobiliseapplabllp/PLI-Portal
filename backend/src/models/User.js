const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');
const { ROLES } = require('../config/constants');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    employeeCode: { type: DataTypes.STRING(32), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    // Retained for legacy rows only — authentication is email-OTP only and
    // nothing reads this column any more (see migration 013).
    passwordHash: { type: DataTypes.STRING(255), allowNull: true },
    phone: { type: DataTypes.STRING(32), allowNull: true },
    departmentId: { type: DataTypes.UUID, allowNull: true },
    designation: { type: DataTypes.STRING(128), allowNull: true },
    joiningDate: { type: DataTypes.DATEONLY, allowNull: true },
    managerId: { type: DataTypes.UUID, allowNull: true },
    role: {
      // Hardcoded ENUM string to match the DB column after migration script runs.
      // Do NOT use DataTypes.ENUM(...Object.values(ROLES)) because Sequelize alter
      // would drop+recreate the ENUM and lose legacy 'final_reviewed' value.
      type: DataTypes.ENUM('employee', 'manager', 'senior_manager', 'hr_admin', 'final_approver', 'admin', 'md', 'director', 'sales_director', 'finance'),
      defaultValue: ROLES.EMPLOYEE,
    },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    mustChangePassword: { type: DataTypes.BOOLEAN, defaultValue: true },
    kpiReviewApplicable: { type: DataTypes.BOOLEAN, defaultValue: true },
    // Saturday rostering applicability — column added by migration 011 (users table
    // is at the 64-index cap so sync({alter:true}) cannot add it).
    rosterApplicable: { type: DataTypes.BOOLEAN, defaultValue: true },
    lastLogin: { type: DataTypes.DATE, allowNull: true },
    hdGroupId: {
      type:      DataTypes.INTEGER,
      allowNull: true,
      field:     'hd_group_id',
      comment:   'Helpdesk group assignment — used in helpdesk module only',
    },
  },
  {
    tableName: 'users',
    hooks: {
      beforeCreate: async (user) => {
        if (user.passwordHash && !String(user.passwordHash).startsWith('$2')) {
          user.passwordHash = await bcrypt.hash(user.passwordHash, 12);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('passwordHash') && user.passwordHash && !String(user.passwordHash).startsWith('$2')) {
          user.passwordHash = await bcrypt.hash(user.passwordHash, 12);
        }
      },
    },
  }
);

User.prototype.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

module.exports = User;
