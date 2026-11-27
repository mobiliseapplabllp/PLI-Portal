import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  HiOutlineHome,
  HiOutlineClipboardList,
  HiOutlineUserGroup,
  HiOutlineDocumentReport,
  HiOutlineCog,
  HiOutlineCalendar,
  HiOutlineShieldCheck,
  HiOutlineChartBar,
  HiOutlineCollection,
  HiOutlineClipboardCheck,
  HiOutlineOfficeBuilding,
  HiOutlineDocumentText,
  HiOutlineTable,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineViewGridAdd,
  HiOutlinePlus,
  HiOutlinePencilAlt,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineFolderOpen,
  HiOutlineFlag,
  HiOutlineCheckCircle,
  HiOutlineClipboard,
  HiOutlineEye,
  HiOutlinePaperAirplane,
  HiOutlineAnnotation,
  HiOutlineInbox,
  HiOutlineClipboardCheck as HiOutlineMyRequests,
  HiOutlineTicket,
  HiOutlineBookOpen,
  HiOutlineSpeakerphone,
  HiOutlineKey,
  HiOutlineSwitchHorizontal,
  HiOutlineCurrencyRupee,
} from 'react-icons/hi';
import { ROLE_CONFIG } from '../../utils/constants';
import { listAllocationExceptionsApi } from '../../api/pm/allocation.api';
import { getMyKpiDefinitionAccessApi } from '../../api/kpiDefinitionRequest.api';
import LakshyaLogo from '../common/LakshyaLogo';

const allocExceptionsItem = { to: '/pm/allocation-exceptions', label: 'Allocation exceptions', icon: HiOutlineInbox, badgeKey: 'allocExceptions' };

// ── KPI Nav Items ─────────────────────────────────────────────────────────────
const kpiNavItems = {
  employee: [
    { to: '/employee/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'KPI',
      icon: HiOutlineClipboardList,
      children: [
        { to: '/employee/kpis', label: 'My KPIs', icon: HiOutlineClipboardList },
      ],
    },
  ],
  manager: [
    { to: '/manager/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { to: '/manager/team', label: 'My Team', icon: HiOutlineUserGroup },
    {
      label: 'KPI',
      icon: HiOutlineClipboardList,
      children: [
        { to: '/manager/team-kpi', label: 'Team KPIs', icon: HiOutlineClipboardList },
        { to: '/employee/kpis', label: 'My KPIs', icon: HiOutlineClipboardCheck },
      ],
    },
  ],
  senior_manager: [
    { to: '/manager/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { to: '/manager/team', label: 'My Team', icon: HiOutlineUserGroup },
    {
      label: 'KPI',
      icon: HiOutlineClipboardList,
      children: [
        { to: '/manager/team-kpi', label: 'Team KPIs', icon: HiOutlineClipboardList },
        { to: '/employee/kpis', label: 'My KPIs', icon: HiOutlineClipboardCheck },
      ],
    },
  ],
  hr_admin: [
    { to: '/hr-admin/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    // No KPI section by default — hr_admin has no automatic KPI-definition
    // rights anymore (see kpiDefinitionApproval.service.js canDefine()). It's
    // injected dynamically below only once this user is actually granted
    // Definer/Approver access, same as any other role.
    {
      label: 'Miscellaneous',
      icon: HiOutlineViewGridAdd,
      children: [
        { to: '/admin/reports', label: 'Reports', icon: HiOutlineDocumentReport },
      ],
    },
  ],
  final_approver: [
    { to: '/final-approver/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'KPI',
      icon: HiOutlineClipboardList,
      children: [
        { to: '/final-approver/workbench', label: 'Approval Workbench', icon: HiOutlineClipboardCheck },
      ],
    },
    { to: '/admin/reports', label: 'Reports', icon: HiOutlineChartBar },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { to: '/admin/employees', label: 'Employees', icon: HiOutlineUserGroup },
    { to: '/admin/departments', label: 'Departments', icon: HiOutlineOfficeBuilding },
    { to: '/manager/team', label: 'My Team', icon: HiOutlineUserGroup },
    {
      label: 'KPI',
      icon: HiOutlineClipboardList,
      children: [
        { to: '/hr-admin/kpi-plans/create', label: 'Create KPI', icon: HiOutlinePlus },
        { to: '/hr-admin/kpi-plans', label: 'Edit KPI', icon: HiOutlinePencilAlt },
        { to: '/manager/team-kpi', label: 'Team KPIs', icon: HiOutlineClipboardList },
        { to: '/employee/kpis', label: 'My KPIs', icon: HiOutlineClipboardCheck },
        { to: '/final-approver/workbench', label: 'Approval Workbench', icon: HiOutlineClipboardCheck },
        { to: '/admin/scoring-config', label: 'Scoring Config', icon: HiOutlineChartBar },
        { to: '/kpi-definition-requests', label: 'KPI Definition Requests', icon: HiOutlineMyRequests },
        { to: '/admin/kpi-definition-delegation', label: 'KPI Delegation', icon: HiOutlineKey },
      ],
    },
    {
      label: 'Miscellaneous',
      icon: HiOutlineViewGridAdd,
      children: [
        { to: '/admin/cycles', label: 'Appraisal Cycles', icon: HiOutlineCalendar },
        { to: '/admin/review-table', label: 'Review Table', icon: HiOutlineTable },
        { to: '/admin/final-review', label: 'Final Approval Overview', icon: HiOutlineShieldCheck },
        { to: '/admin/pli-rules', label: 'PLI Rules', icon: HiOutlineCog },
        { to: '/admin/reports', label: 'Reports', icon: HiOutlineDocumentReport },
      ],
    },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: HiOutlineDocumentText },
  ],
  sales_director: [
    { to: '/manager/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    { to: '/manager/team', label: 'My Team', icon: HiOutlineUserGroup },
    {
      label: 'KPI',
      icon: HiOutlineClipboardList,
      // Create/Edit KPI and KPI Definition Requests are NOT guaranteed here —
      // sales_director has no automatic KPI-definition rights anymore (see
      // kpiDefinitionApproval.service.js canDefine()). Team/My KPIs are
      // ordinary manager duties, unrelated to definer access, so they stay.
      // The definer-only links are injected dynamically below once granted.
      children: [
        { to: '/manager/team-kpi', label: 'Team KPIs', icon: HiOutlineClipboardList },
        { to: '/employee/kpis', label: 'My KPIs', icon: HiOutlineClipboardCheck },
      ],
    },
    {
      label: 'Miscellaneous',
      icon: HiOutlineViewGridAdd,
      children: [
        { to: '/admin/reports', label: 'Reports', icon: HiOutlineDocumentReport },
      ],
    },
  ],
  // MD/Director fallback to PM
  md: [],
  director: [],
};

// ── Shared building blocks ────────────────────────────────────────────────────
const opsBaseChildren = [
  { to: '/helpdesk/tickets',        label: 'Tickets',        icon: HiOutlineTicket },
  // { to: '/helpdesk/knowledge-base', label: 'Knowledge Base', icon: HiOutlineBookOpen },
  // { to: '/helpdesk/announcements',  label: 'Announcements',  icon: HiOutlineSpeakerphone },
];
const opsFullChildren = [
  ...opsBaseChildren,
  { to: '/helpdesk/reports', label: 'Reports', icon: HiOutlineChartBar },
];

const surveyMgrChildren = [
  { to: '/csat/dashboard',  label: 'CSAT Dashboard',   icon: HiOutlineChartBar },
  { to: '/csat/send',       label: 'Send Survey',       icon: HiOutlinePaperAirplane },
  { to: '/csat/my-requests',label: 'My Requests',       icon: HiOutlineMyRequests },
  { to: '/csat/responses',  label: 'Survey Responses',  icon: HiOutlineChartBar },
];
const surveyAdminChildren = [
  { to: '/csat/dashboard',            label: 'CSAT Dashboard',   icon: HiOutlineChartBar },
  { to: '/csat/client-organisations', label: 'Client Orgs',      icon: HiOutlineOfficeBuilding },
  { to: '/csat/approval-inbox',       label: 'Approval Inbox',   icon: HiOutlineInbox },
  { to: '/csat/surveys',              label: 'Survey Builder',    icon: HiOutlinePencilAlt },
  { to: '/csat/send',                 label: 'Send Survey',       icon: HiOutlinePaperAirplane },
  { to: '/csat/responses',            label: 'Survey Responses',  icon: HiOutlineChartBar },
];
const surveyReadChildren = [
  { to: '/csat/dashboard', label: 'CSAT Dashboard',  icon: HiOutlineChartBar },
  { to: '/csat/responses', label: 'Survey Responses', icon: HiOutlineChartBar },
];

// ── PM Nav Items ──────────────────────────────────────────────────────────────
const pmNavItems = {
  // ── Employee ──────────────────────────────────────────────────────────────
  employee: [
    { to: '/pm/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'Project Management',
      icon: HiOutlineFolderOpen,
      children: [
        { to: '/pm/projects', label: 'All Projects', icon: HiOutlineFolderOpen },
      ],
    },
    {
      label: 'Operations Management',
      icon: HiOutlineTicket,
      children: opsBaseChildren,
    },
    {
      label: 'Miscellaneous',
      icon: HiOutlineViewGridAdd,
      children: [
        { to: '/pm/my-tasks', label: 'My Tasks', icon: HiOutlineCheckCircle },
      ],
    },
  ],

  // ── Manager ───────────────────────────────────────────────────────────────
  manager: [
    { to: '/pm/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'Project Management',
      icon: HiOutlineFolderOpen,
      children: [
        { to: '/pm/projects',        label: 'All Projects',    icon: HiOutlineFolderOpen },
        { to: '/pm/projects/create', label: 'Create Project',  icon: HiOutlinePlus },
        { to: '/pm/utilisation',     label: 'Resource Utilisation', icon: HiOutlineChartBar },
        allocExceptionsItem,
      ],
    },
    {
      label: 'Operations Management',
      icon: HiOutlineTicket,
      children: opsFullChildren,
    },
    {
      label: 'Survey Management',
      icon: HiOutlineAnnotation,
      children: surveyMgrChildren,
    },
    {
      label: 'Miscellaneous',
      icon: HiOutlineViewGridAdd,
      children: [
        { to: '/pm/my-tasks', label: 'My Tasks', icon: HiOutlineCheckCircle },
      ],
    },
    // PM Settings is admin-only — not shown to managers.
  ],

  // ── Senior Manager ────────────────────────────────────────────────────────
  senior_manager: [
    { to: '/pm/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'Project Management',
      icon: HiOutlineFolderOpen,
      children: [
        { to: '/pm/projects',        label: 'All Projects',   icon: HiOutlineFolderOpen },
        { to: '/pm/projects/create', label: 'Create Project', icon: HiOutlinePlus },
        { to: '/pm/utilisation',     label: 'Resource Utilisation', icon: HiOutlineChartBar },
        allocExceptionsItem,
      ],
    },
    {
      label: 'Operations Management',
      icon: HiOutlineTicket,
      children: opsFullChildren,
    },
    {
      label: 'Survey Management',
      icon: HiOutlineAnnotation,
      children: surveyMgrChildren,
    },
    {
      label: 'Miscellaneous',
      icon: HiOutlineViewGridAdd,
      children: [
        { to: '/pm/my-tasks', label: 'My Tasks', icon: HiOutlineCheckCircle },
      ],
    },
    {
      label: 'Settings',
      icon: HiOutlineCog,
      children: [
        // PM Settings is admin-only — not shown to senior managers.
        { to: '/helpdesk/settings', label: 'Operations Settings', icon: HiOutlineCog },
      ],
    },
  ],

  // ── HR Admin ──────────────────────────────────────────────────────────────
  hr_admin: [
    { to: '/pm/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'Project Management',
      icon: HiOutlineFolderOpen,
      children: [
        { to: '/pm/projects', label: 'All Projects', icon: HiOutlineFolderOpen },
      ],
    },
    {
      label: 'Operations Management',
      icon: HiOutlineTicket,
      children: opsBaseChildren,
    },
    {
      label: 'Survey Management',
      icon: HiOutlineAnnotation,
      children: surveyReadChildren,
    },
  ],

  // ── Final Approver ────────────────────────────────────────────────────────
  final_approver: [
    { to: '/pm/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'Project Management',
      icon: HiOutlineFolderOpen,
      children: [
        { to: '/pm/projects', label: 'All Projects', icon: HiOutlineFolderOpen },
      ],
    },
    {
      label: 'Operations Management',
      icon: HiOutlineTicket,
      children: opsBaseChildren,
    },
    {
      label: 'Survey Management',
      icon: HiOutlineAnnotation,
      children: surveyReadChildren,
    },
  ],

  // ── MD ────────────────────────────────────────────────────────────────────
  md: [
    { to: '/pm/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'Project Management',
      icon: HiOutlineFolderOpen,
      children: [
        { to: '/pm/projects',    label: 'All Projects',         icon: HiOutlineFolderOpen },
        { to: '/pm/utilisation', label: 'Resource Utilisation', icon: HiOutlineChartBar },
        allocExceptionsItem,
      ],
    },
    {
      label: 'Operations Management',
      icon: HiOutlineTicket,
      children: opsBaseChildren,
    },
  ],

  // ── Director ──────────────────────────────────────────────────────────────
  director: [
    { to: '/pm/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'Project Management',
      icon: HiOutlineFolderOpen,
      children: [
        { to: '/pm/projects',    label: 'All Projects',         icon: HiOutlineFolderOpen },
        { to: '/pm/utilisation', label: 'Resource Utilisation', icon: HiOutlineChartBar },
        allocExceptionsItem,
      ],
    },
    {
      label: 'Operations Management',
      icon: HiOutlineTicket,
      children: opsBaseChildren,
    },
  ],

  // ── Admin ─────────────────────────────────────────────────────────────────
  admin: [
    { to: '/pm/dashboard', label: 'Dashboard', icon: HiOutlineHome },
    {
      label: 'Project Management',
      icon: HiOutlineFolderOpen,
      children: [
        { to: '/pm/projects',        label: 'All Projects',   icon: HiOutlineFolderOpen },
        { to: '/pm/projects/create', label: 'Create Project', icon: HiOutlinePlus },
        { to: '/pm/utilisation',     label: 'Resource Utilisation', icon: HiOutlineChartBar },
        allocExceptionsItem,
      ],
    },
    {
      label: 'Operations Management',
      icon: HiOutlineTicket,
      children: opsFullChildren,
    },
    {
      label: 'Survey Management',
      icon: HiOutlineAnnotation,
      children: surveyAdminChildren,
    },
    {
      label: 'Miscellaneous',
      icon: HiOutlineViewGridAdd,
      children: [
        { to: '/pm/my-tasks', label: 'My Tasks', icon: HiOutlineCheckCircle },
      ],
    },
    {
      label: 'Settings',
      icon: HiOutlineCog,
      children: [
        { to: '/pm/settings',        label: 'PM Settings',         icon: HiOutlineCog },
        { to: '/helpdesk/settings',  label: 'Operations Settings', icon: HiOutlineCog },
      ],
    },
  ],

  // ── Sales Director — no PM module access ──────────────────────────────────
  sales_director: [],
};

// ── Helpdesk Nav Items (KPI module only — unchanged) ─────────────────────────
const hdBaseItems = [
  { section: 'Operations Management' },
  { to: '/helpdesk/dashboard',     label: 'Dashboard',     icon: HiOutlineHome },
  { to: '/helpdesk/tickets',        label: 'Tickets',       icon: HiOutlineTicket },
  // { to: '/helpdesk/knowledge-base', label: 'Knowledge Base', icon: HiOutlineBookOpen },
  // { to: '/helpdesk/announcements',  label: 'Announcements', icon: HiOutlineSpeakerphone },
];

const hdWithGroups = [
  ...hdBaseItems,
  { to: '/helpdesk/reports', label: 'Reports', icon: HiOutlineChartBar },
];

const hdWithSettings = [
  ...hdWithGroups,
  { to: '/helpdesk/settings', label: 'Settings', icon: HiOutlineCog },
];

// Inject Helpdesk section into KPI nav items (KPI module sidebar unchanged)
kpiNavItems.employee      = [...kpiNavItems.employee,       ...hdBaseItems];
kpiNavItems.manager       = [...kpiNavItems.manager,        ...hdWithGroups];
kpiNavItems.senior_manager = [...kpiNavItems.senior_manager, ...hdWithGroups];
kpiNavItems.hr_admin      = [...kpiNavItems.hr_admin,       ...hdBaseItems];
kpiNavItems.final_approver = [...kpiNavItems.final_approver, ...hdBaseItems];
kpiNavItems.admin         = [...kpiNavItems.admin,          ...hdWithSettings];
kpiNavItems.sales_director = [...kpiNavItems.sales_director, ...hdBaseItems];
kpiNavItems.md            = [...kpiNavItems.md,             ...hdBaseItems];
kpiNavItems.director      = [...kpiNavItems.director,       ...hdBaseItems];
// Finance has no KPI duties — falls back to the PM module, same as md/director.
kpiNavItems.finance       = [];

// ── Billing (Finance) ─────────────────────────────────────────────────────────
// Finance lives inside the PM module: projects are what get billed. Appended
// (not replacing) the existing per-role pmNavItems arrays above, so nothing
// already there (Operations/Survey Management, Settings, etc.) is lost.
const billingItem = { to: '/pm/billing', label: 'Billing Register', icon: HiOutlineCurrencyRupee };
pmNavItems.finance = [
  { to: '/pm/dashboard', label: 'PM Dashboard', icon: HiOutlineHome },
  { to: '/pm/projects', label: 'All Projects', icon: HiOutlineFolderOpen },
  billingItem,
];
pmNavItems.admin          = [...pmNavItems.admin,          billingItem];
pmNavItems.md             = [...pmNavItems.md,             billingItem];
pmNavItems.director       = [...pmNavItems.director,       billingItem];
pmNavItems.senior_manager = [...pmNavItems.senior_manager, billingItem];

// ── CSAT Nav Items ────────────────────────────────────────────────────────────
// Client Surveys is now also its own top-level module (Header's module
// switcher), separate from the Survey Management section already nested
// inside pmNavItems above — kept both intentionally so nothing already live
// in Project Management's sidebar changes; this is what the header's new
// "Client Surveys" module button needs to show its own nav.
const csatNavItems = {
  admin: [
    { to: '/csat/dashboard', label: 'CSAT Dashboard', icon: HiOutlineHome },
    { to: '/csat/client-organisations', label: 'Client Orgs', icon: HiOutlineOfficeBuilding },
    { to: '/csat/approval-inbox', label: 'Approval Inbox', icon: HiOutlineInbox },
    {
      label: 'Surveys',
      icon: HiOutlineAnnotation,
      children: [
        { to: '/csat/surveys', label: 'Survey Builder', icon: HiOutlinePencilAlt },
        { to: '/csat/send', label: 'Send Survey', icon: HiOutlinePaperAirplane },
        { to: '/csat/responses', label: 'Survey Responses', icon: HiOutlineChartBar },
      ],
    },
  ],
  manager: [
    { to: '/csat/dashboard', label: 'CSAT Dashboard', icon: HiOutlineHome },
    { to: '/csat/client-organisations', label: 'Client Orgs', icon: HiOutlineOfficeBuilding },
    { to: '/csat/send', label: 'Send Survey', icon: HiOutlinePaperAirplane },
    { to: '/csat/my-requests', label: 'My Requests', icon: HiOutlineMyRequests },
    { to: '/csat/responses', label: 'Survey Responses', icon: HiOutlineChartBar },
  ],
  // Read-only audiences
  hr_admin: [
    { to: '/csat/dashboard', label: 'CSAT Dashboard', icon: HiOutlineHome },
    { to: '/csat/responses', label: 'Survey Responses', icon: HiOutlineChartBar },
  ],
};
csatNavItems.senior_manager = csatNavItems.manager;
csatNavItems.final_approver = csatNavItems.hr_admin;
// Roles with no client-survey remit
csatNavItems.employee = [];
csatNavItems.md = [];
csatNavItems.director = [];
csatNavItems.sales_director = [];
csatNavItems.finance = [];

// ── Rostering Nav Items ───────────────────────────────────────────────────────
// Roster managers (manager/senior_manager/sales_director) plan their own team;
// admin + hr_admin see every team; everyone else gets their personal view only.
// The Saturday Trend matrix lives as a tab inside the Saturday Roster page,
// so it needs no nav entry of its own.
const rosterSelfItems = [
  { to: '/roster/dashboard', label: 'Roster Dashboard', icon: HiOutlineHome },
  { to: '/roster/my', label: 'My Saturdays', icon: HiOutlineCalendar },
  { to: '/roster/board', label: 'Saturday Trend', icon: HiOutlineTable },
];

const rosterManagerItems = [
  { to: '/roster/dashboard', label: 'Roster Dashboard', icon: HiOutlineHome },
  { to: '/roster/board', label: 'Saturday Roster', icon: HiOutlineCalendar },
  { to: '/roster/swaps', label: 'Swaps & Comp-Offs', icon: HiOutlineSwitchHorizontal },
  { to: '/roster/coverage', label: 'Coverage', icon: HiOutlineChartBar },
  { to: '/roster/settings', label: 'Roster Settings', icon: HiOutlineCog },
  { to: '/roster/my', label: 'My Saturdays', icon: HiOutlineClipboardCheck },
];

// Admin/HR administer the roster but are not rostered themselves
const rosterAdminItems = rosterManagerItems.filter((i) => i.to !== '/roster/my');

const rosterNavItems = {
  employee: rosterSelfItems,
  manager: rosterManagerItems,
  senior_manager: rosterManagerItems,
  sales_director: rosterManagerItems,
  admin: rosterAdminItems,
  hr_admin: rosterAdminItems,
  final_approver: rosterSelfItems,
  md: rosterSelfItems,
  director: rosterSelfItems,
  // Finance isn't rostered — personal/self view, consistent with md/director.
  finance: rosterSelfItems,
};

export default function Sidebar({ collapsed, onToggle, onNavClick }) {
  const { user } = useSelector((state) => state.auth);
  const { activeModule } = useSelector((state) => state.app);
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState({});
  const [badges, setBadges] = useState({});
  const [kpiDefAccess, setKpiDefAccess] = useState(null);

  // Pending-exception count, fetched once; fails silently. Approver roles get every
  // pending request, other PM roles get their own pending requests (server decides).
  const isAdmin = ['admin', 'manager', 'senior_manager', 'md', 'director'].includes(user?.role);
  useEffect(() => {
    if (!isAdmin) return;
    let alive = true;
    listAllocationExceptionsApi({ status: 'pending' })
      .then((r) => {
        if (!alive) return;
        const d = r.data?.data;
        setBadges((b) => ({ ...b, allocExceptions: Array.isArray(d) ? d.length : 0 }));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [isAdmin]);

  // Only 'admin' has automatic KPI-definition rights — every other role,
  // including hr_admin and sales_director, needs an explicit Definer/Approver
  // grant (see kpiDefinitionApproval.service.js canDefine()). So this check
  // runs for everyone except admin.
  const hasStaticKpiDefLinks = user?.role === 'admin';
  useEffect(() => {
    if (!user || hasStaticKpiDefLinks) return;
    let alive = true;
    getMyKpiDefinitionAccessApi()
      .then((r) => { if (alive) setKpiDefAccess(r.data?.data || null); })
      .catch(() => {});
    return () => { alive = false; };
  }, [user, hasStaticKpiDefLinks]);

  const navMapByModule = { pm: pmNavItems, roster: rosterNavItems, csat: csatNavItems, kpi: kpiNavItems };
  const navMap = navMapByModule[activeModule] || kpiNavItems;
  const baseItems = navMap[user?.role] || navMap.employee || [];

  // Inject "Create/Edit KPI" and "KPI Definition Requests" into the role's
  // "KPI" section for a granted Definer/Approver — without mutating the
  // shared module-level nav arrays above. If the role has no KPI section at
  // all (e.g. hr_admin, who has no guaranteed KPI items), one is appended.
  const items = (() => {
    if (!kpiDefAccess || (!kpiDefAccess.isDefiner && !kpiDefAccess.isApprover)) return baseItems;

    const definerLinks = [
      { to: '/hr-admin/kpi-plans/create', label: 'Create KPI', icon: HiOutlinePlus },
      { to: '/hr-admin/kpi-plans', label: 'Edit KPI', icon: HiOutlinePencilAlt },
      { to: '/kpi-definition-requests', label: 'KPI Definition Requests', icon: HiOutlineMyRequests },
    ];

    const hasKpiSection = baseItems.some((item) => item.label === 'KPI');
    const withInjected = baseItems.map((item) => {
      if (item.label !== 'KPI') return item;
      const children = [...(item.children || [])];
      const hasPath = (to) => children.some((c) => c.to === to);
      definerLinks.forEach((link) => { if (!hasPath(link.to)) children.push(link); });
      return { ...item, children };
    });

    if (hasKpiSection) return withInjected;

    // No KPI section existed for this role at all — add one, placed right
    // after the first (Dashboard) item.
    const newSection = { label: 'KPI', icon: HiOutlineClipboardList, children: [...definerLinks] };
    return [withInjected[0], newSection, ...withInjected.slice(1)];
  })();
  const roleConfig = ROLE_CONFIG[user?.role] || ROLE_CONFIG.employee;

  // Accordion: opening a section replaces openMenus wholesale, so it's the ONLY
  // entry left standing — every other section closes as a side effect, not by
  // being individually told to. Clicking the already-open section collapses it
  // (back to {}, nothing open).
  const toggleMenu = (label) => setOpenMenus((prev) => (prev[label] ? {} : { [label]: true }));

  const isChildActive = (children) =>
    children.some((c) => location.pathname === c.to.split('?')[0]);

  // Whichever section the current route falls under becomes the one open
  // section — same accordion rule as toggleMenu, so navigating to a link
  // inside a different section closes whatever was open before, and landing
  // on a fresh page (reload/deep link) opens the right section automatically.
  useEffect(() => {
    const active = items.find((item) => item.children && isChildActive(item.children));
    // Landing on a plain link (no submenu) still has to collapse whatever
    // section was open — `active` is undefined then, and doing nothing here
    // left the PREVIOUS section's state untouched, so it kept showing open.
    setOpenMenus(active ? { [active.label]: true } : {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, activeModule, user?.role]);

  if (!user) return null;

  const linkClass = (isActive) =>
    `flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-50 text-primary-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  // Each module carries its own header accent so the shell reads as a distinct app
  const moduleAccent = {
    pm: 'from-emerald-600 to-emerald-700',
    roster: 'from-violet-600 to-violet-700',
    csat: 'from-amber-600 to-amber-700',
  };
  const moduleLabel = { pm: 'Project Mgmt', roster: 'Rostering', csat: 'Client Surveys' };
  const headerAccent = moduleAccent[activeModule] || roleConfig.accentClass;
  const headerLabel = moduleLabel[activeModule] || roleConfig.label;

  return (
    <aside
      className={`${collapsed ? 'w-16' : 'w-64'} h-full bg-white border-r border-gray-200 flex flex-col transition-all duration-200 ease-in-out`}
    >
      {/* Role-accented header */}
      <div className={`h-16 flex items-center justify-between px-4 border-b border-gray-200 bg-gradient-to-r ${headerAccent}`}>
        <div className={`flex items-center ${collapsed ? 'justify-center w-full' : ''}`}>
          <LakshyaLogo className="w-7 h-7 text-white flex-shrink-0" />
          {!collapsed && (
            <div className="ml-2">
              <div className="text-xs text-white/70 leading-none">Lakshya Portal</div>
              <div className="text-sm font-bold text-white leading-tight whitespace-nowrap">{headerLabel}</div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {items.map((item, idx) => {
          if (item.section) {
            return !collapsed ? (
              <div key={`section-${idx}`} className="pt-4 pb-1 px-4">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{item.section}</p>
              </div>
            ) : (
              <div key={`section-${idx}`} className="border-t border-gray-200 my-2" />
            );
          }

          if (item.children) {
            const childActive = isChildActive(item.children);
            const isOpen = openMenus[item.label] ?? childActive;

            return (
              <div key={`submenu-${idx}`}>
                <button
                  onClick={() => !collapsed && toggleMenu(item.label)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    childActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <div className={`flex items-center ${collapsed ? '' : 'gap-3'}`}>
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                  </div>
                  {!collapsed && (
                    isOpen
                      ? <HiOutlineChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      : <HiOutlineChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  )}
                </button>

                {!collapsed && isOpen && (
                  <div className="ml-4 mt-0.5 space-y-0.5 border-l-2 border-gray-100 pl-3">
                    {item.children.map((child, cIdx) => (
                      <NavLink
                        key={`${child.to}-${cIdx}`}
                        to={child.to}
                        className={({ isActive }) => linkClass(isActive)}
                        onClick={onNavClick}
                      >
                        <child.icon className="w-4 h-4 flex-shrink-0" />
                        <span className="whitespace-nowrap">{child.label}</span>
                        {child.badgeKey && badges[child.badgeKey] > 0 && (
                          <span className="ml-auto inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full bg-amber-100 text-amber-700 text-[11px] font-semibold tabular-nums">
                            {badges[child.badgeKey]}
                          </span>
                        )}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={`${item.to}-${idx}`}
              to={item.to}
              className={({ isActive }) => linkClass(isActive)}
              title={collapsed ? item.label : undefined}
              onClick={onNavClick}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-gray-200 hidden md:block">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center py-3 text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <HiOutlineChevronRight className="w-5 h-5" />
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <HiOutlineChevronLeft className="w-4 h-4" />
              <span>Collapse</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
