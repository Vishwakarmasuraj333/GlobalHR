export type ShowcaseCategory =
  | "all"
  | "core"
  | "time"
  | "talent"
  | "operations"
  | "finance"
  | "admin";

export type ShowcaseIconName =
  | "PieChart"
  | "Users"
  | "Clock"
  | "FileClock"
  | "CalendarX"
  | "AlarmClockOff"
  | "LogOut"
  | "ClipboardCheck"
  | "BrainCircuit"
  | "Settings"
  | "Award"
  | "Gauge"
  | "UserPlus"
  | "Timer"
  | "Navigation"
  | "TabletSmartphone"
  | "Palmtree"
  | "CalendarRange"
  | "FileText"
  | "LifeBuoy"
  | "Megaphone"
  | "Mail"
  | "ListChecks"
  | "Wrench"
  | "Handshake"
  | "Landmark"
  | "Wallet"
  | "CreditCard"
  | "Building2"
  | "CircleDollarSign"
  | "Boxes"
  | "MapPin"
  | "Contact"
  | "Network"
  | "CalendarClock"
  | "AlertTriangle"
  | "SlidersHorizontal"
  | "Share2"
  | "ShieldCheck"
  | "Lock";

export type ServiceIconName =
  | "MonitorCog"
  | "Shuffle"
  | "UsersRound"
  | "HelpCircle";

export interface ShowcaseCategoryOption {
  id: ShowcaseCategory;
  label: string;
}

export interface ShowcaseModule {
  id: string;
  name: string;
  category: Exclude<ShowcaseCategory, "all">;
  icon: ShowcaseIconName;
  summary: string;
  highlights: string[];
}

export interface ServicePillar {
  id: string;
  title: string;
  description: string;
  icon: ServiceIconName;
}

export const SHOWCASE_CATEGORIES: ShowcaseCategoryOption[] = [
  { id: "all", label: "All Modules" },
  { id: "core", label: "Core HR & People" },
  { id: "time", label: "Time & Attendance" },
  { id: "talent", label: "Talent & Performance" },
  { id: "operations", label: "Comms & Operations" },
  { id: "finance", label: "Finance & Billing" },
  { id: "admin", label: "Admin & Security" },
];

export const SHOWCASE_SERVICE_PILLARS: ServicePillar[] = [
  {
    id: "implementation",
    title: "System Implementation",
    description:
      "Our experts ensure Global HR is up and running smoothly for your business from day one, so you can start making an impact right away.",
    icon: "MonitorCog",
  },
  {
    id: "switching",
    title: "Free Switching Service",
    description:
      "Our Free Switching Service makes it easy to migrate your HR data from your existing system over to Global HR, without any added hassle.",
    icon: "Shuffle",
  },
  {
    id: "training",
    title: "Online or On-Site Training",
    description:
      "Get your whole workforce up to speed quickly with tailored training sessions delivered by our specialists either online or on-site.",
    icon: "UsersRound",
  },
  {
    id: "support",
    title: "Full Service Support Desk",
    description:
      "Our dedicated support hours (9am – 5pm) make it easy to get instant help from real HR experts, even if you operate offices outside the UK.",
    icon: "HelpCircle",
  },
];

export const SHOWCASE_MODULES: ShowcaseModule[] = [
  // Row 1
  {
    id: "dashboard",
    name: "Dashboard",
    category: "core",
    icon: "PieChart",
    summary:
      "A unified executive overview showing real-time headcount, attendance trends, pending approvals, and key HR metrics at a glance.",
    highlights: [
      "Live KPI cards for workforce status and leave balances",
      "Role-tailored widgets for admins, managers, and staff",
      "Instant drill-down into pending actions and alerts",
    ],
  },
  {
    id: "employee-manager",
    name: "Employee Manager",
    category: "core",
    icon: "Users",
    summary:
      "Centralised employee profiles storing personal records, contracts, job history, documents, and emergency contacts securely in one place.",
    highlights: [
      "Complete lifecycle records from onboarding to offboarding",
      "Multi-post job history and employment check tracking",
      "Fast directory search with department and site filters",
    ],
  },
  {
    id: "attendance",
    name: "Attendance",
    category: "time",
    icon: "Clock",
    summary:
      "Monitor daily clock-ins, absences, and working patterns across offices, remote staff, and shift teams with automated summaries.",
    highlights: [
      "Real-time attendance boards and daily exception flags",
      "Biometric, web, and mobile check-in compatibility",
      "Exportable payroll-ready attendance logs",
    ],
  },
  {
    id: "timesheet",
    name: "Timesheet",
    category: "time",
    icon: "FileClock",
    summary:
      "Streamline weekly and monthly time recording, project allocation, manager sign-off, and billing reports in one intuitive workflow.",
    highlights: [
      "Simple project and task hour entry for staff",
      "One-click manager review and multi-level approval",
      "Accurate billable vs. non-billable reporting",
    ],
  },

  // Row 2
  {
    id: "leave",
    name: "Leave",
    category: "time",
    icon: "CalendarX",
    summary:
      "Automate annual leave, sick absence, TOIL, and custom leave policies with team calendars and instant approval notifications.",
    highlights: [
      "Automated accrual rules and carry-over calculations",
      "Shared team calendar to prevent staffing clashes",
      "Self-service requests with instant balance previews",
    ],
  },
  {
    id: "late-coming",
    name: "Late Coming",
    category: "time",
    icon: "AlarmClockOff",
    summary:
      "Automatically flag tardy arrivals against configured grace periods and shift schedules to maintain consistent punctuality.",
    highlights: [
      "Configurable grace periods per site or department",
      "Automated manager alerts for recurring late trends",
      "Clear monthly punctuality summaries for reviews",
    ],
  },
  {
    id: "outdoor-entries",
    name: "Outdoor Entries",
    category: "time",
    icon: "LogOut",
    summary:
      "Record off-site meetings, client visits, and field assignments accurately so mobile employees are never misclassified as absent.",
    highlights: [
      "Quick on-duty request and check-in logging",
      "Location and purpose notes tied to daily attendance",
      "Manager sign-off integrated directly with timesheets",
    ],
  },
  {
    id: "survey",
    name: "Survey",
    category: "talent",
    icon: "ClipboardCheck",
    summary:
      "Launch pulse surveys, engagement polls, and exit questionnaires to capture actionable employee sentiment across your organisation.",
    highlights: [
      "Flexible question types and anonymous response mode",
      "Automated participation reminders and deadline tracking",
      "Visual response breakdowns by team or location",
    ],
  },

  // Row 3
  {
    id: "knowledge-and-skills",
    name: "Knowledge and Skills",
    category: "talent",
    icon: "BrainCircuit",
    summary:
      "Map employee competencies, certifications, and training progress to close skill gaps and plan workforce development.",
    highlights: [
      "Competency matrix linked to job roles and reviews",
      "Expiry tracking for licences and compliance training",
      "Targeted learning recommendations per employee",
    ],
  },
  {
    id: "setting-manager",
    name: "Setting Manager",
    category: "admin",
    icon: "Settings",
    summary:
      "Configure module-level defaults, approval workflows, naming conventions, and business rules without needing developer support.",
    highlights: [
      "Granular defaults for leave, shifts, and notifications",
      "Custom field and label tailoring for your brand",
      "Centralised configuration audit trail",
    ],
  },
  {
    id: "achievement",
    name: "Achievement",
    category: "talent",
    icon: "Award",
    summary:
      "Recognise milestones, awards, certifications, and peer shout-outs to boost morale and build a high-recognition workplace culture.",
    highlights: [
      "Structured award badges and milestone tracking",
      "Visible employee recognition timeline",
      "Connects achievements directly into annual appraisals",
    ],
  },
  {
    id: "performance",
    name: "Performance",
    category: "talent",
    icon: "Gauge",
    summary:
      "Run annual appraisals, continuous check-ins, and 360° feedback cycles aligned with company goals and competency frameworks.",
    highlights: [
      "Configurable review templates and scoring scales",
      "Automated completion prompts for staff and managers",
      "Goal progress linked to development and pay decisions",
    ],
  },

  // Row 4
  {
    id: "recruitment",
    name: "Recruitment",
    category: "talent",
    icon: "UserPlus",
    summary:
      "Manage the end-to-end hiring pipeline from job posting and candidate screening through interview scheduling and offer onboarding.",
    highlights: [
      "Publish vacancies directly to boards and career pages",
      "Structured interview scorecards and stage tracking",
      "One-click conversion of hired candidates to employees",
    ],
  },
  {
    id: "over-time",
    name: "Over Time",
    category: "time",
    icon: "Timer",
    summary:
      "Track, authorise, and calculate overtime hours accurately using flexible rate multipliers, weekday/weekend rules, and caps.",
    highlights: [
      "Automated overtime calculation from raw clock data",
      "Pre-approval workflows to control labour spend",
      "Direct mapping to payroll overtime pay codes",
    ],
  },
  {
    id: "mileage",
    name: "Mileage",
    category: "finance",
    icon: "Navigation",
    summary:
      "Simplify business travel claims with structured mileage logs, vehicle rate tables, and fast manager reimbursement approvals.",
    highlights: [
      "Standard mileage rate calculation by vehicle type",
      "Start/end journey notes with receipt attachments",
      "Consolidated claim totals ready for finance export",
    ],
  },
  {
    id: "device-manager-module",
    name: "Device Manager Module",
    category: "admin",
    icon: "TabletSmartphone",
    summary:
      "Register, monitor, and synchronise biometric terminals, RFID readers, and approved mobile check-in devices across every site.",
    highlights: [
      "Centralised terminal health and sync status checks",
      "Employee-to-device enrollment management",
      "Secure device authorisation for mobile punching",
    ],
  },

  // Row 5
  {
    id: "holiday-manager",
    name: "Holiday Manager",
    category: "time",
    icon: "Palmtree",
    summary:
      "Maintain public holidays, regional bank holidays, and company shutdown calendars tailored to every country and office location.",
    highlights: [
      "Multi-country and regional holiday calendar sets",
      "Automatic deduction exclusion from leave requests",
      "Year-ahead holiday rollover in minutes",
    ],
  },
  {
    id: "shift-manager",
    name: "Shift Manager",
    category: "time",
    icon: "CalendarRange",
    summary:
      "Build rotating rosters, split shifts, and flexible work patterns effortlessly while preventing scheduling conflicts across teams.",
    highlights: [
      "Fixed, flexible, and rotating shift templates",
      "Instant shift swaps and coverage visibility",
      "Automatic alignment with attendance and overtime rules",
    ],
  },
  {
    id: "policy-document-management",
    name: "Policy Document Management",
    category: "core",
    icon: "FileText",
    summary:
      "Distribute employee handbooks, compliance policies, and HR documents securely with version control and read-receipt tracking.",
    highlights: [
      "Centralised folder library with role-based access",
      "Digital employee acknowledgement tracking",
      "Full document version history and expiry alerts",
    ],
  },
  {
    id: "support",
    name: "Support",
    category: "operations",
    icon: "LifeBuoy",
    summary:
      "Built-in HR helpdesk ticketing allowing employees to raise queries, track resolution status, and get timely assistance.",
    highlights: [
      "Categorised ticket routing to HR or IT teams",
      "SLA response tracking and status notifications",
      "Searchable ticket history for repeat inquiries",
    ],
  },

  // Row 6
  {
    id: "announcement",
    name: "Announcement",
    category: "operations",
    icon: "Megaphone",
    summary:
      "Share company news, policy updates, and key events across the entire workforce or targeted departments and locations.",
    highlights: [
      "Audience targeting by branch, role, or department",
      "Scheduled publishing and archive management",
      "Prominent dashboard banners for urgent notices",
    ],
  },
  {
    id: "email-manager",
    name: "Email Manager",
    category: "operations",
    icon: "Mail",
    summary:
      "Customise automated HR email templates for leave approvals, onboarding invites, reminders, and announcements with your branding.",
    highlights: [
      "Dynamic merge tags for personalised messages",
      "Event-triggered delivery for every workflow stage",
      "Sent log history to confirm message delivery",
    ],
  },
  {
    id: "checklist-config",
    name: "Checklist Config",
    category: "operations",
    icon: "ListChecks",
    summary:
      "Standardise onboarding, offboarding, and compliance processes with reusable task checklists assigned to the right owners.",
    highlights: [
      "Automated task assignment across HR, IT, and managers",
      "Due-date tracking with completion progress bars",
      "Consistent compliance audit trail for every starter",
    ],
  },
  {
    id: "utilities-manager",
    name: "Utilities Manager",
    category: "admin",
    icon: "Wrench",
    summary:
      "Access bulk import/export tools, data cleanup utilities, and routine maintenance helpers that save administrators hours each week.",
    highlights: [
      "Validated CSV/Excel bulk upload templates",
      "Scheduled data archiving and export helpers",
      "Safe administrative diagnostic tools",
    ],
  },

  // Row 7
  {
    id: "partners-dashboard",
    name: "Partners Dashboard",
    category: "operations",
    icon: "Handshake",
    summary:
      "Empower resellers, HR consultants, and partner accounts with a dedicated portal to manage clients, referrals, and commissions.",
    highlights: [
      "Multi-client status overview from one login",
      "Referral pipeline and onboarding tracking",
      "Clear commission and partner tier summaries",
    ],
  },
  {
    id: "bank-manager",
    name: "Bank Manager",
    category: "finance",
    icon: "Landmark",
    summary:
      "Maintain verified employee and organisation bank account details securely for accurate payroll disbursements and reimbursements.",
    highlights: [
      "Encrypted storage of sort codes, IBAN, and account data",
      "Change approval controls to prevent payment errors",
      "Bank-file export readiness for batch payroll runs",
    ],
  },
  {
    id: "expense-manager",
    name: "Expenses Manager",
    category: "finance",
    icon: "Wallet",
    summary:
      "Digitise employee expense claims with receipt uploads, category limits, multi-step sign-off, and fast finance reconciliation.",
    highlights: [
      "Photo receipt upload and category tagging",
      "Policy limit validation before manager approval",
      "Real-time spend visibility by department",
    ],
  },
  {
    id: "subscription-manager",
    name: "Subscription Manager",
    category: "finance",
    icon: "CreditCard",
    summary:
      "Manage company plan tiers, active seat counts, billing cycles, and invoice history seamlessly with transparent usage tracking.",
    highlights: [
      "Live active-user vs. licensed-seat monitoring",
      "Flexible upgrades as your headcount grows",
      "Downloadable VAT invoices and payment history",
    ],
  },

  // Row 8
  {
    id: "organisation-details",
    name: "Organisation Details",
    category: "core",
    icon: "Building2",
    summary:
      "Store legal entity profiles, registered addresses, branding assets, tax identifiers, and corporate configuration in one record.",
    highlights: [
      "Branded logos applied across reports and emails",
      "Company registration and statutory reference fields",
      "Clean profile setup supporting global operations",
    ],
  },
  {
    id: "currency-manager",
    name: "Currency Manager",
    category: "finance",
    icon: "CircleDollarSign",
    summary:
      "Support international teams effortlessly with multi-currency salaries, expense claims, exchange rates, and reporting conversions.",
    highlights: [
      "Multi-currency support across payroll and expenses",
      "Configurable exchange rates with effective dates",
      "Consolidated financial views in your base currency",
    ],
  },
  {
    id: "master-data-manager",
    name: "Master Data Manager",
    category: "admin",
    icon: "Boxes",
    summary:
      "Centralise shared lookup tables such as departments, designations, cost centres, grades, and document categories across all modules.",
    highlights: [
      "Single source of truth for dropdowns and codes",
      "Bulk updates that stay consistent platform-wide",
      "Prevents duplicate or misspelled HR records",
    ],
  },
  {
    id: "operational-location",
    name: "Operational Location",
    category: "core",
    icon: "MapPin",
    summary:
      "Manage multiple offices, branches, warehouses, and remote hubs with location-specific time zones, calendars, and policies.",
    highlights: [
      "Site-level time zones, addresses, and geofencing",
      "Branch-specific holiday and shift assignment",
      "Location-based headcount and attendance filtering",
    ],
  },

  // Row 9
  {
    id: "contact-manager",
    name: "Contact Manager",
    category: "core",
    icon: "Contact",
    summary:
      "Keep internal directories, emergency contacts, vendor points of contact, and key stakeholders organised and instantly accessible.",
    highlights: [
      "Searchable staff and external stakeholder directory",
      "Verified emergency contact records for safety",
      "Privacy controls for sensitive contact fields",
    ],
  },
  {
    id: "hierarchy-manager",
    name: "Hierarchy Manager",
    category: "core",
    icon: "Network",
    summary:
      "Visualise and update reporting lines, department structures, and approval chains across simple or matrix organisations.",
    highlights: [
      "Interactive org chart reflecting live reporting lines",
      "Automatic routing of leave and review approvals",
      "Supports multi-level and dotted-line management",
    ],
  },
  {
    id: "period-manager",
    name: "Period Manager",
    category: "admin",
    icon: "CalendarClock",
    summary:
      "Define fiscal years, payroll periods, appraisal cycles, and leave years with lock controls to protect finalised historical data.",
    highlights: [
      "Lock closed periods to prevent retroactive edits",
      "Separate cycles for payroll, leave, and reviews",
      "Automated period rollover preparation",
    ],
  },
  {
    id: "exception-handler",
    name: "Exception Handler",
    category: "operations",
    icon: "AlertTriangle",
    summary:
      "Detect and resolve missing punches, scheduling conflicts, sync errors, and policy anomalies before payroll processing begins.",
    highlights: [
      "Centralised exception queue with severity badges",
      "One-click manager correction and audit notes",
      "Zero-surprise payroll readiness checks",
    ],
  },

  // Row 10
  {
    id: "system-settings",
    name: "System Settings",
    category: "admin",
    icon: "SlidersHorizontal",
    summary:
      "Fine-tune global preferences including date formats, session rules, branding themes, SSO options, and notification gateways.",
    highlights: [
      "Enterprise-wide localisation and formatting options",
      "Security session timeouts and password policies",
      "SMTP, webhook, and integration configuration",
    ],
  },
  {
    id: "entity-manager",
    name: "Entity Manager",
    category: "admin",
    icon: "Share2",
    summary:
      "Operate multiple subsidiaries, sister companies, or legal entities under one unified Global HR instance with segregated reporting.",
    highlights: [
      "Clean multi-entity data separation and roll-ups",
      "Independent policies and branding per entity",
      "Cross-entity employee transfer support",
    ],
  },
  {
    id: "security-manager",
    name: "Security Manager",
    category: "admin",
    icon: "ShieldCheck",
    summary:
      "Protect sensitive HR data with comprehensive audit logs, login monitoring, IP controls, and proactive compliance safeguards.",
    highlights: [
      "Full activity audit logs for regulatory reviews",
      "Brute-force protection and login anomaly alerts",
      "Server-enforced access control on every request",
    ],
  },
  {
    id: "profile-and-permissions",
    name: "Profile and Permissions",
    category: "admin",
    icon: "Lock",
    summary:
      "Assign fine-grained role-based access control across modules, actions, and data scopes so every user sees only what they should.",
    highlights: [
      "Custom roles for HR, Payroll, Managers, and Staff",
      "View, create, edit, approve, and export permissions",
      "Instant permission updates with zero downtime",
    ],
  },
];
