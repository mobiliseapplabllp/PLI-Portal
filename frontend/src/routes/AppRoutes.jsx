import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PrivateRoute from './PrivateRoute';
import RoleRoute from './RoleRoute';
import AppLayout from '../components/layout/AppLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';

// Auth pages
import LoginPage from '../pages/auth/LoginPage';

// Employee pages
import EmployeeDashboard from '../pages/employee/EmployeeDashboard';
import MyKpiList from '../pages/employee/MyKpiList';
import KpiSelfAssessment from '../pages/employee/KpiSelfAssessment';
import QuarterlySummary from '../pages/employee/QuarterlySummary';

// Manager pages
import ManagerDashboard from '../pages/manager/ManagerDashboard';
import TeamList from '../pages/manager/TeamList';
import AssignKpis from '../pages/manager/AssignKpis';
import ReviewTeamKpi from '../pages/manager/ReviewTeamKpi';
import TeamKpiReviewTable from '../pages/manager/TeamKpiReviewTable';
import ManagerTeamKpi from '../pages/manager/ManagerTeamKpi';

// HR Admin pages
import HrAdminDashboard from '../pages/hr-admin/HrAdminDashboard';
import KpiPlanManagement from '../pages/hr-admin/KpiPlanManagement';
import CreateKpiPlan from '../pages/hr-admin/CreateKpiPlan';

// Final Approver pages
import FinalApproverDashboard from '../pages/final-approver/FinalApproverDashboard';
import FinalApprovalWorkbench from '../pages/final-approver/FinalApprovalWorkbench';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import EmployeeManagement from '../pages/admin/EmployeeManagement';
import DepartmentManagement from '../pages/admin/DepartmentManagement';
import CycleManagement from '../pages/admin/CycleManagement';
import FinalReviewWorkbench from '../pages/admin/FinalReviewWorkbench';
import AdminReviewTable from '../pages/admin/AdminReviewTable';
import KpiTemplates from '../pages/admin/KpiTemplates';
import PliRuleConfig from '../pages/admin/PliRuleConfig';
import ScoringConfigPage from '../pages/admin/ScoringConfigPage';
import Reports from '../pages/admin/Reports';
import AuditLogs from '../pages/admin/AuditLogs';
import KpiDefinitionDelegation from '../pages/admin/KpiDefinitionDelegation';

// CSAT pages
import ClientOrgsPage from '../pages/csat/ClientOrgsPage';
import ClientEmployeesPage from '../pages/csat/ClientEmployeesPage';
import SurveyBuilderPage from '../pages/csat/SurveyBuilderPage';
import SendSurveyPage from '../pages/csat/SendSurveyPage';
import PublicSurveyPage from '../pages/csat/PublicSurveyPage';
import CsatDashboardPage from '../pages/csat/CsatDashboardPage';
import SurveyResponsesPage from '../pages/csat/SurveyResponsesPage';
import RecipientResponsePage from '../pages/csat/RecipientResponsePage';
import SurveyPreviewPage from '../pages/csat/SurveyPreviewPage';
import SurveyApprovalInboxPage from '../pages/csat/SurveyApprovalInboxPage';
import SurveyApprovalDetailPage from '../pages/csat/SurveyApprovalDetailPage';
import MyApprovalRequestsPage from '../pages/csat/MyApprovalRequestsPage';

// PM pages
import UnifiedDashboard from '../pages/pm/UnifiedDashboard';
import PMDashboard from '../pages/pm/PMDashboard';
import ProjectList from '../pages/pm/ProjectList';
import CreateProject from '../pages/pm/CreateProject';
import ProjectDetail from '../pages/pm/ProjectDetail';
import MilestoneBoard from '../pages/pm/MilestoneBoard';
import GanttView from '../pages/pm/GanttView';
import TaskBoard from '../pages/pm/TaskBoard';
import DailyLogForm from '../pages/pm/DailyLogForm';
import DailyLogHistory from '../pages/pm/DailyLogHistory';
import MyTasks from '../pages/pm/MyTasks';
import PMSettings from '../pages/pm/PMSettings';
import ResourceUtilisation from '../pages/pm/ResourceUtilisation';
import AllocationExceptions from '../pages/pm/AllocationExceptions';
import BillingRegister from '../pages/pm/BillingRegister';

// Rostering pages
import RosterDashboard from '../pages/roster/RosterDashboard';
import RosterBoard from '../pages/roster/RosterBoard';
import MySaturdays from '../pages/roster/MySaturdays';
import RosterCoverage from '../pages/roster/RosterCoverage';
import SwapApprovals from '../pages/roster/SwapApprovals';
import RosterSettings from '../pages/roster/RosterSettings';

// Helpdesk pages (lazy-loaded)
const HdDashboard          = lazy(() => import('../pages/helpdesk/HdDashboard'));
const TicketList           = lazy(() => import('../pages/helpdesk/TicketList'));
const CreateTicket         = lazy(() => import('../pages/helpdesk/CreateTicket'));
const DeletedTickets       = lazy(() => import('../pages/helpdesk/DeletedTickets'));
const TicketDetail         = lazy(() => import('../pages/helpdesk/TicketDetail'));
const KnowledgeBase        = lazy(() => import('../pages/helpdesk/KnowledgeBase'));
const HdAnnouncements      = lazy(() => import('../pages/helpdesk/HdAnnouncements'));
const HdSettings           = lazy(() => import('../pages/helpdesk/HdSettings'));
const TicketApprovalRespond = lazy(() => import('../pages/helpdesk/TicketApprovalRespond'));
const PublicWidget          = lazy(() => import('../pages/helpdesk/PublicWidget'));
const SolutionDetail        = lazy(() => import('../pages/helpdesk/SolutionDetail'));
const HdReports             = lazy(() => import('../pages/helpdesk/HdReports'));

// Common
import ProfilePage from '../pages/common/ProfilePage';
import NotFoundPage from '../pages/common/NotFoundPage';
import KpiDefinitionRequests from '../pages/common/KpiDefinitionRequests';

const ALL_ROLES = ['admin', 'manager', 'senior_manager', 'employee', 'hr_admin', 'final_approver', 'md', 'director', 'sales_director', 'finance'];
const BILLING_VIEWERS = ['finance', 'admin', 'md', 'director', 'senior_manager'];
const PM_CREATORS = ['admin', 'manager', 'senior_manager'];
const HD_MANAGER_ROLES = ['admin', 'manager', 'senior_manager'];

function HomeRedirect() {
  const { user } = useSelector((state) => state.auth);
  if (!user) return <Navigate to="/login" replace />;
  const map = {
    employee:        '/employee/dashboard',
    manager:         '/manager/dashboard',
    senior_manager:  '/manager/dashboard',
    hr_admin:        '/hr-admin/dashboard',
    final_approver:  '/final-approver/dashboard',
    admin:           '/admin/dashboard',
    md:              '/pm/dashboard',
    director:        '/pm/dashboard',
    sales_director:  '/manager/dashboard',
  };
  return <Navigate to={map[user.role] || '/pm/dashboard'} replace />;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" />}>
      <Routes>
        {/* Fully public — no auth, no layout */}
        <Route path="/survey/:token" element={<PublicSurveyPage />} />

        {/* Helpdesk public routes — no auth, no layout */}
        <Route path="/helpdesk/approvals/respond" element={<TicketApprovalRespond />} />
        <Route path="/widget/:token" element={<PublicWidget />} />

        {/* Auth-protected but NO sidebar/header — admin sees the exact client view */}
        <Route
          path="/csat/surveys/:surveyId/preview"
          element={
            <PrivateRoute>
              <SurveyPreviewPage />
            </PrivateRoute>
          }
        />

        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected routes inside layout */}
        <Route
          element={
            <PrivateRoute>
              <AppLayout />
            </PrivateRoute>
          }
        >
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* Employee routes */}
          <Route path="/employee/dashboard" element={<RoleRoute roles={['employee', 'manager', 'senior_manager', 'admin', 'sales_director']}><EmployeeDashboard /></RoleRoute>} />
          <Route path="/employee/kpis" element={<RoleRoute roles={['employee', 'manager', 'senior_manager', 'admin', 'sales_director']}><MyKpiList /></RoleRoute>} />
          <Route path="/employee/kpis/:assignmentId" element={<RoleRoute roles={['employee', 'manager', 'senior_manager', 'admin', 'sales_director']}><KpiSelfAssessment /></RoleRoute>} />
          <Route path="/employee/quarterly" element={<RoleRoute roles={['employee', 'manager', 'senior_manager', 'admin', 'sales_director']}><QuarterlySummary /></RoleRoute>} />

          {/* Manager routes */}
          <Route path="/manager/dashboard" element={<RoleRoute roles={['manager', 'senior_manager', 'admin', 'sales_director']}><ManagerDashboard /></RoleRoute>} />
          <Route path="/manager/team" element={<RoleRoute roles={['manager', 'senior_manager', 'admin', 'sales_director']}><TeamList /></RoleRoute>} />
          <Route path="/manager/assign-kpis" element={<RoleRoute roles={['manager', 'senior_manager', 'admin', 'sales_director']}><AssignKpis /></RoleRoute>} />
          <Route path="/manager/review/:assignmentId" element={<RoleRoute roles={['manager', 'senior_manager', 'admin', 'sales_director']}><ReviewTeamKpi /></RoleRoute>} />
          <Route path="/manager/team-review" element={<RoleRoute roles={['manager', 'senior_manager', 'admin', 'sales_director']}><TeamKpiReviewTable /></RoleRoute>} />
          <Route path="/manager/team-kpi" element={<RoleRoute roles={['manager', 'senior_manager', 'admin', 'sales_director']}><ManagerTeamKpi /></RoleRoute>} />

          {/* HR Admin routes */}
          <Route path="/hr-admin/dashboard" element={<RoleRoute roles={['hr_admin', 'admin']}><HrAdminDashboard /></RoleRoute>} />
          {/* Open to ALL_ROLES: a user granted KPI Definer rights (any role, e.g.
              an 'employee') must be able to reach this page too — the real
              permission check lives server-side in kpiDefinitionApproval.service.js. */}
          <Route path="/hr-admin/kpi-plans" element={<RoleRoute roles={ALL_ROLES}><KpiPlanManagement /></RoleRoute>} />
          <Route path="/hr-admin/kpi-plans/create" element={<RoleRoute roles={ALL_ROLES}><CreateKpiPlan /></RoleRoute>} />
          <Route path="/admin/kpi-templates" element={<RoleRoute roles={['hr_admin', 'admin']}><KpiTemplates /></RoleRoute>} />
          <Route path="/admin/kpi-definition-delegation" element={<RoleRoute roles={['admin']}><KpiDefinitionDelegation /></RoleRoute>} />
          <Route path="/kpi-definition-requests" element={<RoleRoute roles={ALL_ROLES}><KpiDefinitionRequests /></RoleRoute>} />

          {/* Final Approver routes */}
          <Route path="/final-approver/dashboard" element={<RoleRoute roles={['final_approver', 'admin']}><FinalApproverDashboard /></RoleRoute>} />
          <Route path="/final-approver/workbench" element={<RoleRoute roles={['final_approver', 'admin']}><FinalApprovalWorkbench /></RoleRoute>} />
          <Route path="/final-approver/workbench/:employeeId/:fy/:quarter" element={<RoleRoute roles={['final_approver', 'admin']}><FinalApprovalWorkbench /></RoleRoute>} />

          {/* Admin routes */}
          <Route path="/admin/dashboard" element={<RoleRoute roles={['admin']}><AdminDashboard /></RoleRoute>} />
          <Route path="/admin/employees" element={<RoleRoute roles={['admin']}><EmployeeManagement /></RoleRoute>} />
          <Route path="/admin/departments" element={<RoleRoute roles={['admin']}><DepartmentManagement /></RoleRoute>} />
          <Route path="/admin/cycles" element={<RoleRoute roles={['admin']}><CycleManagement /></RoleRoute>} />
          <Route path="/admin/final-review" element={<RoleRoute roles={['admin']}><FinalReviewWorkbench /></RoleRoute>} />
          <Route path="/admin/final-review/:assignmentId" element={<RoleRoute roles={['admin']}><FinalReviewWorkbench /></RoleRoute>} />
          <Route path="/admin/review-table" element={<RoleRoute roles={['admin']}><AdminReviewTable /></RoleRoute>} />
          <Route path="/admin/pli-rules" element={<RoleRoute roles={['admin']}><PliRuleConfig /></RoleRoute>} />
          <Route path="/admin/scoring-config" element={<RoleRoute roles={['admin']}><ScoringConfigPage /></RoleRoute>} />
          <Route path="/admin/reports" element={<RoleRoute roles={['hr_admin', 'final_approver', 'admin', 'manager', 'senior_manager', 'sales_director']}><Reports /></RoleRoute>} />
          <Route path="/admin/audit-logs" element={<RoleRoute roles={['admin']}><AuditLogs /></RoleRoute>} />

          {/* PM routes — accessible to all roles */}
          <Route path="/pm/dashboard" element={<RoleRoute roles={ALL_ROLES}><UnifiedDashboard /></RoleRoute>} />
          <Route path="/pm/projects" element={<RoleRoute roles={ALL_ROLES}><ProjectList /></RoleRoute>} />
          <Route path="/pm/projects/create" element={<RoleRoute roles={PM_CREATORS}><CreateProject /></RoleRoute>} />
          <Route path="/pm/projects/:id" element={<RoleRoute roles={ALL_ROLES}><ProjectDetail /></RoleRoute>} />
          <Route path="/pm/projects/:id/milestones" element={<RoleRoute roles={ALL_ROLES}><MilestoneBoard /></RoleRoute>} />
          <Route path="/pm/projects/:id/gantt" element={<RoleRoute roles={ALL_ROLES}><GanttView /></RoleRoute>} />
          <Route path="/pm/projects/:id/tasks" element={<RoleRoute roles={ALL_ROLES}><TaskBoard /></RoleRoute>} />
          <Route path="/pm/projects/:id/daily-log" element={<RoleRoute roles={ALL_ROLES}><DailyLogForm /></RoleRoute>} />
          <Route path="/pm/projects/:id/daily-logs" element={<RoleRoute roles={ALL_ROLES}><DailyLogHistory /></RoleRoute>} />
          <Route path="/pm/my-tasks" element={<RoleRoute roles={ALL_ROLES}><MyTasks /></RoleRoute>} />
          <Route path="/pm/settings" element={<RoleRoute roles={['admin']}><PMSettings /></RoleRoute>} />
          <Route path="/pm/utilisation" element={<RoleRoute roles={['admin', 'manager', 'senior_manager', 'md', 'director']}><ResourceUtilisation /></RoleRoute>} />
          <Route path="/pm/allocation-exceptions" element={<RoleRoute roles={['admin', 'manager', 'senior_manager', 'md', 'director']}><AllocationExceptions /></RoleRoute>} />
          <Route path="/pm/billing" element={<RoleRoute roles={BILLING_VIEWERS}><BillingRegister /></RoleRoute>} />

          {/* Saturday Rostering */}
          <Route path="/roster/dashboard" element={<RoleRoute roles={ALL_ROLES}><RosterDashboard /></RoleRoute>} />
          <Route path="/roster/board" element={<RoleRoute roles={ALL_ROLES}><RosterBoard /></RoleRoute>} />
          <Route path="/roster/my" element={<RoleRoute roles={ALL_ROLES}><MySaturdays /></RoleRoute>} />
          <Route path="/roster/coverage" element={<RoleRoute roles={['manager', 'senior_manager', 'sales_director', 'admin', 'hr_admin']}><RosterCoverage /></RoleRoute>} />
          <Route path="/roster/swaps" element={<RoleRoute roles={['manager', 'senior_manager', 'sales_director', 'admin', 'hr_admin']}><SwapApprovals /></RoleRoute>} />
          <Route path="/roster/settings" element={<RoleRoute roles={['manager', 'senior_manager', 'sales_director', 'admin', 'hr_admin']}><RosterSettings /></RoleRoute>} />

          {/* CSAT routes */}
          <Route path="/csat/client-organisations" element={<RoleRoute roles={['admin', 'manager', 'senior_manager']}><ClientOrgsPage /></RoleRoute>} />
          <Route path="/csat/client-organisations/:orgId/employees" element={<RoleRoute roles={['admin', 'manager', 'senior_manager']}><ClientEmployeesPage /></RoleRoute>} />
          <Route path="/csat/dashboard" element={<RoleRoute roles={ALL_ROLES}><CsatDashboardPage /></RoleRoute>} />
          <Route path="/csat/surveys" element={<RoleRoute roles={['admin']}><SurveyBuilderPage /></RoleRoute>} />
          <Route path="/csat/send" element={<RoleRoute roles={['admin', 'manager', 'senior_manager']}><SendSurveyPage /></RoleRoute>} />
          <Route path="/csat/send/:dispatchId/revise" element={<RoleRoute roles={['manager', 'senior_manager']}><SendSurveyPage /></RoleRoute>} />
          <Route path="/csat/responses" element={<RoleRoute roles={['admin', 'manager', 'senior_manager', 'hr_admin', 'final_approver']}><SurveyResponsesPage /></RoleRoute>} />
          <Route path="/csat/responses/:dispatchId/recipient/:recipientId" element={<RoleRoute roles={['admin', 'manager', 'senior_manager', 'hr_admin', 'final_approver']}><RecipientResponsePage /></RoleRoute>} />
          <Route path="/csat/approval-inbox" element={<RoleRoute roles={['admin']}><SurveyApprovalInboxPage /></RoleRoute>} />
          <Route path="/csat/approval/:approvalId" element={<RoleRoute roles={['admin', 'manager', 'senior_manager']}><SurveyApprovalDetailPage /></RoleRoute>} />
          <Route path="/csat/my-requests" element={<RoleRoute roles={['manager', 'senior_manager']}><MyApprovalRequestsPage /></RoleRoute>} />

          {/* Helpdesk routes */}
          <Route path="/helpdesk" element={<Navigate to="/helpdesk/dashboard" replace />} />
          <Route path="/helpdesk/dashboard" element={<RoleRoute roles={ALL_ROLES}><HdDashboard /></RoleRoute>} />
          <Route path="/helpdesk/tickets" element={<RoleRoute roles={ALL_ROLES}><TicketList /></RoleRoute>} />
          {/* Any authenticated role, including employee, can create a ticket —
              they just can't assign it directly to a teammate (CreateTicket.jsx
              hides that field unless the user already has assign rights). */}
          <Route path="/helpdesk/tickets/new" element={<RoleRoute roles={ALL_ROLES}><CreateTicket /></RoleRoute>} />
          {/* Admin-only recycle bin (migration 067 soft delete) — must come before
              the /:id route below so "deleted" is never captured as a ticket id. */}
          <Route path="/helpdesk/tickets/deleted" element={<RoleRoute roles={['admin']}><DeletedTickets /></RoleRoute>} />
          <Route path="/helpdesk/tickets/:id" element={<RoleRoute roles={ALL_ROLES}><TicketDetail /></RoleRoute>} />
          <Route path="/helpdesk/knowledge-base" element={<RoleRoute roles={ALL_ROLES}><KnowledgeBase /></RoleRoute>} />
          <Route path="/helpdesk/solutions/:id" element={<SolutionDetail />} />
          <Route path="/helpdesk/announcements" element={<RoleRoute roles={ALL_ROLES}><HdAnnouncements /></RoleRoute>} />
          <Route path="/helpdesk/settings" element={<RoleRoute roles={['admin', 'senior_manager']}><HdSettings /></RoleRoute>} />
          <Route path="/helpdesk/reports" element={<RoleRoute roles={HD_MANAGER_ROLES}><HdReports /></RoleRoute>} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
