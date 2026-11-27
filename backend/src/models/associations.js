const Department = require('./Department');
const User = require('./User');
const ScoringConfig = require('./ScoringConfig');
const AppraisalCycle = require('./AppraisalCycle');
const KpiAssignment = require('./KpiAssignment');
const KpiItem = require('./KpiItem');
const KpiPlan = require('./KpiPlan');
const KpiPlanItem = require('./KpiPlanItem');
const QuarterlyApproval = require('./QuarterlyApproval');
const QuarterlyApprovalItem = require('./QuarterlyApprovalItem');
const PliRule = require('./PliRule');
const PliSlab = require('./PliSlab');
const Notification = require('./Notification');
const AuditLog = require('./AuditLog');
const KpiTemplate = require('./KpiTemplate');
const KpiDefiner = require('./KpiDefiner');
const KpiDefinitionApprover = require('./KpiDefinitionApprover');
const KpiDefinitionChangeRequest = require('./KpiDefinitionChangeRequest');
const LoginOtp = require('./LoginOtp');

// ── PM Models ─────────────────────────────────────────────────────────────────
const Project                    = require('./pm/Project');
const ProjectMember              = require('./pm/ProjectMember');
const Milestone                  = require('./pm/Milestone');
const Task                       = require('./pm/Task');
const DailyStatusLog             = require('./pm/DailyStatusLog');
const ProjectNotificationRecipient = require('./pm/ProjectNotificationRecipient');
const PmSettings                 = require('./pm/PmSettings');
const PmHoliday                  = require('./pm/PmHoliday');
const PmDocument                 = require('./pm/PmDocument');
// Phase 2 new models
const PmProjectType              = require('./pm/PmProjectType');
const PmStatus                   = require('./pm/PmStatus');
const PmMemberRole               = require('./pm/PmMemberRole');
const PmMilestoneTemplate        = require('./pm/PmMilestoneTemplate');
const PmStatusReport             = require('./pm/PmStatusReport');
const PmRaidItem                 = require('./pm/PmRaidItem');
const PmMilestoneDateLog         = require('./pm/PmMilestoneDateLog');
const PmAllocationApproval       = require('./pm/PmAllocationApproval');
const AllocationSegment          = require('./pm/AllocationSegment');
const PmAllocationHistory        = require('./pm/PmAllocationHistory');
const PmFinancialDetail          = require('./pm/PmFinancialDetail');
const PmClosure                  = require('./pm/PmClosure');
const PmImportLog                = require('./pm/PmImportLog');

// ── User ─────────────────────────────────────────────────────────────────────
User.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });
Department.hasMany(User, { foreignKey: 'departmentId', as: 'users' });

User.belongsTo(User, { foreignKey: 'managerId', as: 'manager' });
User.hasMany(User, { foreignKey: 'managerId', as: 'directReports' });

// ── AppraisalCycle ────────────────────────────────────────────────────────────
AppraisalCycle.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
AppraisalCycle.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

// ── KpiAssignment ─────────────────────────────────────────────────────────────
KpiAssignment.belongsTo(User, { foreignKey: 'employeeId', as: 'employee' });
KpiAssignment.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });
KpiAssignment.belongsTo(User, { foreignKey: 'managerId', as: 'manager' });
KpiAssignment.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
KpiAssignment.belongsTo(User, { foreignKey: 'lockedById', as: 'lockedBy' });
KpiAssignment.hasMany(KpiItem, { foreignKey: 'kpiAssignmentId', as: 'items' });
KpiItem.belongsTo(KpiAssignment, { foreignKey: 'kpiAssignmentId', as: 'assignment' });

// ── KpiItem back-refs ─────────────────────────────────────────────────────────
KpiItem.belongsTo(KpiPlanItem, { foreignKey: 'kpiPlanItemId', as: 'planItem' });
KpiItem.belongsTo(User, { foreignKey: 'finalApprovedById', as: 'finalApprovedBy' });

// ── KpiPlan ───────────────────────────────────────────────────────────────────
KpiPlan.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
KpiPlan.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });
KpiPlan.hasMany(KpiPlanItem, { foreignKey: 'kpiPlanId', as: 'items', onDelete: 'CASCADE' });
KpiPlanItem.belongsTo(KpiPlan, { foreignKey: 'kpiPlanId', as: 'plan' });

// ── KPI Definition delegation + approval ───────────────────────────────────────
KpiDefiner.belongsTo(User, { foreignKey: 'userId', as: 'user' });
KpiDefiner.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });
KpiDefiner.belongsTo(User, { foreignKey: 'grantedById', as: 'grantedBy' });

KpiDefinitionApprover.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });
KpiDefinitionApprover.belongsTo(User, { foreignKey: 'userId', as: 'user' });
KpiDefinitionApprover.belongsTo(User, { foreignKey: 'assignedById', as: 'assignedBy' });

KpiDefinitionChangeRequest.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });
KpiDefinitionChangeRequest.belongsTo(KpiPlan, { foreignKey: 'planId', as: 'plan' });
KpiDefinitionChangeRequest.belongsTo(User, { foreignKey: 'requestedById', as: 'requestedBy' });
KpiDefinitionChangeRequest.belongsTo(User, { foreignKey: 'approverId', as: 'approver' });
KpiDefinitionChangeRequest.belongsTo(User, { foreignKey: 'reviewedById', as: 'reviewedBy' });

// ── QuarterlyApproval ─────────────────────────────────────────────────────────
QuarterlyApproval.belongsTo(User, { foreignKey: 'employeeId', as: 'employee' });
QuarterlyApproval.belongsTo(User, { foreignKey: 'finalApproverId', as: 'finalApprover' });
QuarterlyApproval.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });
QuarterlyApproval.hasMany(QuarterlyApprovalItem, {
  foreignKey: 'quarterlyApprovalId',
  as: 'items',
  onDelete: 'CASCADE',
});
QuarterlyApprovalItem.belongsTo(QuarterlyApproval, {
  foreignKey: 'quarterlyApprovalId',
  as: 'quarterlyApproval',
});
QuarterlyApprovalItem.belongsTo(KpiPlanItem, { foreignKey: 'kpiPlanItemId', as: 'planItem' });

// ── ScoringConfig ─────────────────────────────────────────────────────────────
ScoringConfig.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
ScoringConfig.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });
QuarterlyApproval.belongsTo(ScoringConfig, { foreignKey: 'scoringConfigId', as: 'scoringConfig' });

// ── PLI ───────────────────────────────────────────────────────────────────────
PliRule.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
PliRule.hasMany(PliSlab, { foreignKey: 'pliRuleId', as: 'slabs', onDelete: 'CASCADE' });
PliSlab.belongsTo(PliRule, { foreignKey: 'pliRuleId', as: 'pliRule' });

// ── Notification ──────────────────────────────────────────────────────────────
Notification.belongsTo(User, { foreignKey: 'recipientId', as: 'recipient' });

// ── AuditLog ──────────────────────────────────────────────────────────────────
AuditLog.belongsTo(User, { foreignKey: 'changedById', as: 'changedBy' });

// ── LoginOtp ──────────────────────────────────────────────────────────────────
LoginOtp.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(LoginOtp, { foreignKey: 'userId', as: 'loginOtps', onDelete: 'CASCADE' });

// ── KpiTemplate ───────────────────────────────────────────────────────────────
KpiTemplate.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });

// ── Project ───────────────────────────────────────────────────────────────────
Project.belongsTo(User, { foreignKey: 'ownerId',          as: 'owner' });
Project.belongsTo(User, { foreignKey: 'accountManagerId', as: 'accountManager' });
Project.belongsTo(User, { foreignKey: 'managerId',        as: 'projectManager' });
Project.belongsTo(User, { foreignKey: 'createdById',      as: 'createdBy' });
Project.belongsTo(User, { foreignKey: 'billedById',       as: 'billedBy' });
Project.hasMany(ProjectMember,               { foreignKey: 'projectId', as: 'members',               onDelete: 'CASCADE' });
Project.hasMany(Milestone,                   { foreignKey: 'projectId', as: 'milestones',             onDelete: 'CASCADE' });
Project.hasMany(Task,                        { foreignKey: 'projectId', as: 'tasks',                  onDelete: 'CASCADE' });
Project.hasMany(DailyStatusLog,              { foreignKey: 'projectId', as: 'dailyLogs',             onDelete: 'CASCADE' });
Project.hasMany(ProjectNotificationRecipient,{ foreignKey: 'projectId', as: 'notificationRecipients', onDelete: 'CASCADE' });
Project.hasMany(PmStatusReport,              { foreignKey: 'projectId', as: 'statusReports',          onDelete: 'CASCADE' });
Project.hasMany(PmRaidItem,                  { foreignKey: 'projectId', as: 'raidItems',              onDelete: 'CASCADE' });
Project.hasOne (PmFinancialDetail,           { foreignKey: 'projectId', as: 'financialDetail',        onDelete: 'CASCADE' });
Project.hasOne (PmClosure,                   { foreignKey: 'projectId', as: 'closure',                onDelete: 'CASCADE' });

ProjectMember.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
ProjectMember.belongsTo(User,    { foreignKey: 'userId',    as: 'user' });

// ── Milestone self-association (parent → sub-milestones) ──────────────────────
Milestone.belongsTo(Project,   { foreignKey: 'projectId',         as: 'project' });
Milestone.belongsTo(User,      { foreignKey: 'accountableUserId', as: 'accountableUser' });
Milestone.belongsTo(Milestone, { foreignKey: 'parentMilestoneId', as: 'parent',        constraints: false });
Milestone.hasMany  (Milestone, { foreignKey: 'parentMilestoneId', as: 'subMilestones', constraints: false });
Milestone.hasMany  (Task,      { foreignKey: 'milestoneId',       as: 'tasks',         onDelete: 'CASCADE' });

Task.belongsTo(Milestone, { foreignKey: 'milestoneId', as: 'milestone' });
Task.belongsTo(Project,   { foreignKey: 'projectId',   as: 'project' });
Task.belongsTo(User,      { foreignKey: 'assignedToId',as: 'assignedTo' });

DailyStatusLog.belongsTo(Project, { foreignKey: 'projectId',  as: 'project' });
DailyStatusLog.belongsTo(User,    { foreignKey: 'createdById', as: 'createdBy' });

ProjectNotificationRecipient.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
ProjectNotificationRecipient.belongsTo(User,    { foreignKey: 'userId',    as: 'user' });

// ── PM Sub-resource associations ──────────────────────────────────────────────
PmStatusReport.belongsTo(Project, { foreignKey: 'projectId',  as: 'project',   constraints: false });
PmStatusReport.belongsTo(User,    { foreignKey: 'createdById', as: 'createdBy', constraints: false });

PmRaidItem.belongsTo(Project, { foreignKey: 'projectId',  as: 'project',        constraints: false });
PmRaidItem.belongsTo(User,    { foreignKey: 'createdById', as: 'createdBy',       constraints: false });
PmRaidItem.belongsTo(User,    { foreignKey: 'ownerId',     as: 'accountableUser', constraints: false });

PmFinancialDetail.belongsTo(Project, { foreignKey: 'projectId', as: 'project', constraints: false });

PmImportLog.belongsTo(User, { foreignKey: 'importedById', as: 'importedBy', constraints: false });

PmMilestoneDateLog.belongsTo(Milestone, { foreignKey: 'milestoneId', as: 'milestone', constraints: false });
PmMilestoneDateLog.belongsTo(User,      { foreignKey: 'changedById',  as: 'changedBy', constraints: false });

PmAllocationApproval.belongsTo(Project,      { foreignKey: 'projectId',     as: 'project',   constraints: false });
PmAllocationApproval.belongsTo(User,         { foreignKey: 'userId',        as: 'user',      constraints: false });
PmAllocationApproval.belongsTo(User,         { foreignKey: 'requestedById', as: 'requestedBy', constraints: false });
PmAllocationApproval.belongsTo(User,         { foreignKey: 'approvedById',  as: 'approvedBy', constraints: false });
// Allocation exception (migration 044): member ↔ its exception request. No FK constraints —
// the approval row outlives the member on decline (member deleted / snapshot restored).
ProjectMember.belongsTo(PmAllocationApproval,   { foreignKey: 'exceptionApprovalId', as: 'exceptionApproval', constraints: false });
PmAllocationApproval.belongsTo(ProjectMember,   { foreignKey: 'memberId',            as: 'member',            constraints: false });

// Allocation segments (migration 045): a member owns N periods. The only real FK is
// memberId → pm_project_members (ON DELETE CASCADE in the DDL); the rest are plain indexed ids.
ProjectMember.hasMany(AllocationSegment,        { foreignKey: 'memberId',            as: 'segments',          onDelete: 'CASCADE' });
AllocationSegment.belongsTo(ProjectMember,      { foreignKey: 'memberId',            as: 'member' });
AllocationSegment.belongsTo(Project,            { foreignKey: 'projectId',           as: 'project',           constraints: false });
AllocationSegment.belongsTo(User,               { foreignKey: 'userId',              as: 'user',              constraints: false });
AllocationSegment.belongsTo(PmAllocationApproval, { foreignKey: 'exceptionApprovalId', as: 'exceptionApproval', constraints: false });
PmAllocationApproval.belongsTo(AllocationSegment, { foreignKey: 'segmentId',         as: 'segment',           constraints: false });
// Allocation history: who changed what
PmAllocationHistory.belongsTo(User,             { foreignKey: 'byId',                as: 'by',                constraints: false });
PmAllocationHistory.belongsTo(AllocationSegment, { foreignKey: 'segmentId',          as: 'segment',           constraints: false });

PmClosure.belongsTo(Project, { foreignKey: 'projectId',   as: 'project',   constraints: false });
PmClosure.belongsTo(User,    { foreignKey: 'signedOffById',as: 'signedOffBy', constraints: false });

// ── PmDocument (polymorphic via entityType + entityId) ────────────────────────
PmDocument.belongsTo(User, { foreignKey: 'uploadedById', as: 'uploadedBy', constraints: false });

// ── CSAT Models ───────────────────────────────────────────────────────────────
const ClientOrganisation = require('./csat/ClientOrganisation');
const ClientEmployee = require('./csat/ClientEmployee');
const Survey = require('./csat/Survey');
const SurveyQuestion = require('./csat/SurveyQuestion');
const SurveyDispatch = require('./csat/SurveyDispatch');
const SurveyRecipient = require('./csat/SurveyRecipient');
const SurveyResponse = require('./csat/SurveyResponse');
const SurveyDispatchApproval = require('./csat/SurveyDispatchApproval');
const SurveyDispatchApprovalFeedback = require('./csat/SurveyDispatchApprovalFeedback');

// ── ClientOrganisation ────────────────────────────────────────────────────────
ClientOrganisation.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
ClientOrganisation.belongsTo(User, { foreignKey: 'managedById', as: 'managedBy' });
ClientOrganisation.hasMany(ClientEmployee, { foreignKey: 'clientOrganisationId', as: 'employees', onDelete: 'CASCADE' });

// ── ClientEmployee ────────────────────────────────────────────────────────────
ClientEmployee.belongsTo(ClientOrganisation, { foreignKey: 'clientOrganisationId', as: 'organisation' });
ClientEmployee.hasMany(SurveyRecipient, { foreignKey: 'clientEmployeeId', as: 'surveyRecipients' });

// ── Survey ────────────────────────────────────────────────────────────────────
Survey.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
Survey.hasMany(SurveyQuestion, { foreignKey: 'surveyId', as: 'questions', onDelete: 'CASCADE' });
Survey.hasMany(SurveyDispatch, { foreignKey: 'surveyId', as: 'dispatches' });

// ── SurveyQuestion ────────────────────────────────────────────────────────────
SurveyQuestion.belongsTo(Survey, { foreignKey: 'surveyId', as: 'survey' });
SurveyQuestion.hasMany(SurveyResponse, { foreignKey: 'surveyQuestionId', as: 'responses' });

// ── SurveyDispatch ────────────────────────────────────────────────────────────
SurveyDispatch.belongsTo(Survey, { foreignKey: 'surveyId', as: 'survey' });
SurveyDispatch.belongsTo(ClientOrganisation, { foreignKey: 'clientOrganisationId', as: 'clientOrganisation' });
SurveyDispatch.belongsTo(User, { foreignKey: 'sentById', as: 'sentBy' });
// Self-referencing: parent dispatch (recurring) ↔ child dispatches
SurveyDispatch.belongsTo(SurveyDispatch, { foreignKey: 'parentDispatchId', as: 'parentDispatch' });
SurveyDispatch.hasMany(SurveyDispatch, { foreignKey: 'parentDispatchId', as: 'childDispatches' });
SurveyDispatch.hasMany(SurveyRecipient, { foreignKey: 'surveyDispatchId', as: 'recipients', onDelete: 'CASCADE' });

// ── SurveyRecipient ───────────────────────────────────────────────────────────
SurveyRecipient.belongsTo(SurveyDispatch, { foreignKey: 'surveyDispatchId', as: 'dispatch' });
SurveyRecipient.belongsTo(ClientEmployee, { foreignKey: 'clientEmployeeId', as: 'employee' });
SurveyRecipient.hasMany(SurveyResponse, { foreignKey: 'surveyRecipientId', as: 'responses', onDelete: 'CASCADE' });

// ── SurveyResponse ────────────────────────────────────────────────────────────
SurveyResponse.belongsTo(SurveyRecipient, { foreignKey: 'surveyRecipientId', as: 'recipient' });
SurveyResponse.belongsTo(SurveyQuestion, { foreignKey: 'surveyQuestionId', as: 'question' });

// ── SurveyDispatchApproval ────────────────────────────────────────────────────
SurveyDispatch.hasMany(SurveyDispatchApproval, { foreignKey: 'surveyDispatchId', as: 'approvals' });
SurveyDispatchApproval.belongsTo(SurveyDispatch, { foreignKey: 'surveyDispatchId', as: 'dispatch' });
SurveyDispatchApproval.belongsTo(User, { foreignKey: 'requestedById', as: 'requestedBy' });
SurveyDispatchApproval.belongsTo(User, { foreignKey: 'reviewedById', as: 'reviewedBy' });
SurveyDispatchApproval.hasMany(SurveyDispatchApprovalFeedback, { foreignKey: 'surveyDispatchApprovalId', as: 'feedbacks' });
SurveyDispatchApprovalFeedback.belongsTo(SurveyDispatchApproval, { foreignKey: 'surveyDispatchApprovalId', as: 'approval' });
SurveyDispatchApprovalFeedback.belongsTo(SurveyQuestion, { foreignKey: 'surveyQuestionId', as: 'question' });

// ── Rostering Models ──────────────────────────────────────────────────────────
const RosterWeek = require('./roster/RosterWeek');
const RosterEntry = require('./roster/RosterEntry');
const RosterCompOff = require('./roster/RosterCompOff');
const RosterSwapRequest = require('./roster/RosterSwapRequest');
const RosterSettings = require('./roster/RosterSettings');
const RosterHoliday = require('./roster/RosterHoliday');
const RosterLeave = require('./roster/RosterLeave');
const RosterEntryChange = require('./roster/RosterEntryChange');

RosterWeek.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
RosterWeek.hasMany(RosterEntry, { foreignKey: 'rosterWeekId', as: 'entries', onDelete: 'CASCADE' });

RosterEntry.belongsTo(RosterWeek, { foreignKey: 'rosterWeekId', as: 'week' });
RosterEntry.belongsTo(User, { foreignKey: 'employeeId', as: 'employee' });
RosterEntry.belongsTo(User, { foreignKey: 'managerId', as: 'manager' });
RosterEntry.belongsTo(User, { foreignKey: 'changedById', as: 'changedBy' });
RosterEntry.belongsTo(User, { foreignKey: 'publishedById', as: 'publishedBy' });

RosterCompOff.belongsTo(User, { foreignKey: 'employeeId', as: 'employee' });
RosterCompOff.belongsTo(User, { foreignKey: 'grantedById', as: 'grantedBy' });
RosterCompOff.belongsTo(RosterEntry, { foreignKey: 'rosterEntryId', as: 'rosterEntry' });

RosterSwapRequest.belongsTo(RosterWeek, { foreignKey: 'rosterWeekId', as: 'week' });
RosterSwapRequest.belongsTo(User, { foreignKey: 'requesterId', as: 'requester' });
RosterSwapRequest.belongsTo(User, { foreignKey: 'targetId', as: 'target' });
RosterSwapRequest.belongsTo(User, { foreignKey: 'decidedById', as: 'decidedBy' });
RosterSwapRequest.belongsTo(RosterEntry, { foreignKey: 'requesterEntryId', as: 'requesterEntry' });
RosterSwapRequest.belongsTo(RosterEntry, { foreignKey: 'targetEntryId', as: 'targetEntry' });

RosterHoliday.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });
RosterLeave.belongsTo(User, { foreignKey: 'employeeId', as: 'employee' });
RosterLeave.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });

RosterEntry.hasMany(RosterEntryChange, { foreignKey: 'rosterEntryId', as: 'changes', onDelete: 'CASCADE' });
RosterEntryChange.belongsTo(RosterEntry, { foreignKey: 'rosterEntryId', as: 'entry' });
RosterEntryChange.belongsTo(User, { foreignKey: 'changedById', as: 'changedBy' });

// Export PM models so other files can import from associations
module.exports = {
  Project, ProjectMember, Milestone, Task, DailyStatusLog, ProjectNotificationRecipient, PmSettings, PmHoliday, PmDocument,
  PmProjectType, PmStatus, PmMilestoneTemplate, PmMemberRole,
  PmStatusReport, PmRaidItem, PmFinancialDetail, PmClosure,
  PmMilestoneDateLog, PmAllocationApproval, AllocationSegment, PmAllocationHistory,
  PmImportLog,
  // CSAT
  ClientOrganisation, ClientEmployee, Survey, SurveyQuestion,
  SurveyDispatch, SurveyRecipient, SurveyResponse,
  SurveyDispatchApproval, SurveyDispatchApprovalFeedback,
  // Rostering
  RosterWeek, RosterEntry, RosterCompOff, RosterSwapRequest,
  RosterSettings, RosterHoliday, RosterLeave, RosterEntryChange,
  // Auth
  LoginOtp,
};
