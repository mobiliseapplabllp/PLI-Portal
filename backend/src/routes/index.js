const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/departments', require('./department.routes'));
router.use('/appraisal-cycles', require('./cycle.routes'));
router.use('/kpi-assignments', require('./kpiAssignment.routes'));
router.use('/kpi-items', require('./kpiItem.routes'));
router.use('/kpi-plans', require('./kpiPlan.routes'));
router.use('/kpi-definition-delegation', require('./kpiDefinitionDelegation.routes'));
router.use('/kpi-definition-requests', require('./kpiDefinitionRequest.routes'));
router.use('/final-approver', require('./finalApprover.routes'));
router.use('/dashboard', require('./dashboard.routes'));
router.use('/reports', require('./report.routes'));
router.use('/kpi-templates', require('./kpiTemplate.routes'));
router.use('/pli-rules', require('./pliRule.routes'));
router.use('/scoring-configs', require('./scoringConfig.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/audit-logs', require('./audit.routes'));
router.use('/pm', require('./pm/index'));
router.use('/csat', require('./csat/index'));
router.use('/helpdesk', require('./helpdesk/index'));
router.use('/roster', require('./roster/index'));

// Public (no-auth) routes — rate-limited inside the file
router.use('/public/survey', require('./public/publicSurvey.routes'));

module.exports = router;
