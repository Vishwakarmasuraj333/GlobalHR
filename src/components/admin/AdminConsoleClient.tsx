"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarClock,
  CreditCard,
  Receipt,
  Handshake,
  Mail,
  ShieldCheck,
  FileSearch,
  Lock,
  Bell,
  Settings,
  Plug,
  HeartPulse,
  Briefcase,
  Home,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  CheckCircle2,
  XCircle,
  PlusCircle,
  Pencil,
  Eye,
  RefreshCw,
  CheckCheck,
  AlertCircle,
  Server,
  ShieldAlert,
  Sun,
  Moon,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import {
  BarTrendChart,
  SubscriptionBreakdown,
  type MonthlyBucket,
  type StatusSegment,
} from "@/components/admin/AdminCharts";
import { AdminConfirmDialog } from "@/components/admin/AdminConfirmDialog";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn, formatDate, formatDateTime, formatPriceCents } from "@/lib/utils";

type SectionId =
  | "overview"
  | "users"
  | "organizations"
  | "trials"
  | "plans"
  | "billing"
  | "ecosystem"
  | "contacts"
  | "roles"
  | "audit"
  | "security"
  | "notifications"
  | "settings"
  | "integrations"
  | "health";

export interface AdminConsoleData {
  currentUser: {
    id: string;
    name: string;
    email: string;
    role: string;
    roleLabel: string;
  };
  metrics: {
    totalUsers: number;
    totalOrganizations: number;
    activeOrganizations: number;
    pendingOrganizations: number;
    totalEmployees: number;
    openTickets: number;
    totalTrials: number;
    activeTrials: number;
    expiredTrials: number;
    activeSubscriptions: number;
    paidSubscriptions: number;
    totalVendors: number;
    totalSupport: number;
    totalPartners: number;
    pendingApprovals: number;
    newContacts: number;
    securityEventsCount: number;
  };
  charts: {
    userRegistrations: MonthlyBucket[];
    organizationGrowth: MonthlyBucket[];
    subscriptionBreakdown: StatusSegment[];
  };
  systemStatus: {
    database: boolean;
    authSecret: boolean;
    email: boolean;
    stripe: boolean;
    storage: boolean;
    redis: boolean;
    environment: string;
    sessionTtlHours: string;
    trialDurationDays: string;
    appUrl: string;
    siteName: string;
  };
  users: Array<{
    id: string;
    name: string;
    email: string;
    jobTitle: string | null;
    phone: string | null;
    status: string;
    roleSlug: string;
    roleName: string;
    organizationName: string | null;
    emailVerified: boolean;
    createdAt: string;
    lastLoginAt: string | null;
  }>;
  organizations: Array<{
    id: string;
    name: string;
    slug: string;
    industry: string | null;
    size: string | null;
    website: string | null;
    status: string;
    membersCount: number;
    employeesCount: number;
    ticketsCount: number;
    activePlanName: string | null;
    admins: Array<{ name: string; email: string }>;
    createdAt: string;
  }>;
  trials: Array<{
    id: string;
    contactName: string;
    contactEmail: string;
    companyName: string;
    sourceForm: string;
    status: string;
    startedAt: string;
    expiresAt: string;
  }>;
  plans: Array<{
    id: string;
    slug: string;
    name: string;
    monthlyPriceCents: number | null;
    yearlyPriceCents: number | null;
    currency: string;
    isCustomPricing: boolean;
    isTrialPlan: boolean;
    trialDurationDays: number;
    isActive: boolean;
    subscriptionsCount: number;
    trialsCount: number;
  }>;
  subscriptions: Array<{
    id: string;
    organizationName: string;
    planName: string;
    isTrialPlan: boolean;
    isCustomPricing: boolean;
    amountCents: number | null;
    currency: string;
    status: string;
    billingInterval: string;
    currentPeriodEnd: string;
    externalSubId: string | null;
    createdAt: string;
  }>;
  vendors: Array<{
    id: string;
    companyName: string;
    category: string | null;
    status: string;
    userEmail: string;
    createdAt: string;
  }>;
  supportAccounts: Array<{
    id: string;
    companyName: string | null;
    specialty: string | null;
    status: string;
    userEmail: string;
    createdAt: string;
  }>;
  partners: Array<{
    id: string;
    companyName: string;
    partnerCode: string;
    region: string | null;
    status: string;
    userEmail: string;
    createdAt: string;
  }>;
  contacts: Array<{
    id: string;
    fullName: string;
    email: string;
    company: string | null;
    subject: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
  roles: Array<{
    id: string;
    slug: string;
    name: string;
    description: string | null;
    usersCount: number;
    permissionKeys: string[];
  }>;
  permissions: Array<{
    id: string;
    key: string;
    name: string;
    module: string;
  }>;
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string | null;
    actorEmail: string | null;
    ipAddress: string | null;
    createdAt: string;
  }>;
  securityEvents: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string | null;
    actorEmail: string | null;
    ipAddress: string | null;
    createdAt: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    category: string;
    isRead: boolean;
    linkHref: string | null;
    createdAt: string;
  }>;
  currentRole: string;
}

const SECTION_META: Record<SectionId, { label: string; group: string; desc: string }> = {
  overview: { label: "Overview", group: "MAIN", desc: "Real-time platform metrics, growth trends, and operational health." },
  users: { label: "User Management", group: "MAIN", desc: "Manage platform accounts, RBAC roles, profile details, and account status." },
  organizations: { label: "Organizations", group: "MAIN", desc: "Create, edit, inspect, activate, or suspend multi-tenant organizations." },
  trials: { label: "Trial Management", group: "BUSINESS MANAGEMENT", desc: "Track 14-day free trials, extend expiry windows, and convert leads." },
  plans: { label: "Plans & Subscriptions", group: "BUSINESS MANAGEMENT", desc: "Manage commercial plans and active tenant subscriptions." },
  billing: { label: "Billing & Payments", group: "BUSINESS MANAGEMENT", desc: "Inspect subscription billing records and Stripe configuration status." },
  ecosystem: { label: "Partner Ecosystem", group: "BUSINESS MANAGEMENT", desc: "Review and approve channel partners, vendors, and support specialists." },
  contacts: { label: "Customer Enquiries", group: "BUSINESS MANAGEMENT", desc: "Respond to and triage inbound contact requests from the website." },
  roles: { label: "Roles & Permissions", group: "SECURITY & ACCESS", desc: "Inspect server-enforced RBAC role assignments and permission matrix." },
  audit: { label: "Audit Logs", group: "SECURITY & ACCESS", desc: "Searchable database trail of sensitive administrative actions." },
  security: { label: "Security Management", group: "SECURITY & ACCESS", desc: "Authentication activity, security controls, and privileged events." },
  notifications: { label: "Notifications", group: "PLATFORM", desc: "Database-backed administrator alerts and read/unread management." },
  settings: { label: "System Settings", group: "PLATFORM", desc: "Platform defaults, branding, session policy, and notification configuration." },
  integrations: { label: "Integration Status", group: "PLATFORM", desc: "Honest environment status for connected external services (no secrets exposed)." },
  health: { label: "System Health", group: "PLATFORM", desc: "Live probes against /api/health and /api/ready with response latency." },
};

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: SectionId; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    title: "MAIN",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "users", label: "User Management", icon: Users },
      { id: "organizations", label: "Organizations", icon: Building2 },
    ],
  },
  {
    title: "BUSINESS MANAGEMENT",
    items: [
      { id: "trials", label: "Trial Management", icon: CalendarClock },
      { id: "plans", label: "Plans & Subscriptions", icon: CreditCard },
      { id: "billing", label: "Billing & Payments", icon: Receipt },
      { id: "ecosystem", label: "Partner Ecosystem", icon: Handshake },
      { id: "contacts", label: "Customer Enquiries", icon: Mail },
    ],
  },
  {
    title: "SECURITY & ACCESS",
    items: [
      { id: "roles", label: "Roles & Permissions", icon: ShieldCheck },
      { id: "audit", label: "Audit Logs", icon: FileSearch },
      { id: "security", label: "Security Management", icon: Lock },
    ],
  },
  {
    title: "PLATFORM",
    items: [
      { id: "notifications", label: "Notifications", icon: Bell },
      { id: "settings", label: "System Settings", icon: Settings },
      { id: "integrations", label: "Integration Status", icon: Plug },
      { id: "health", label: "System Health", icon: HeartPulse },
    ],
  },
];

const PAGE_SIZE = 10;

function statusBadgeVariant(status: string) {
  switch (status) {
    case "ACTIVE":
    case "APPROVED":
    case "RESOLVED":
    case "CONVERTED":
      return "green" as const;
    case "PENDING":
    case "PENDING_VERIFICATION":
    case "TRIAL":
    case "TRIALING":
    case "IN_PROGRESS":
    case "NEW":
    case "PAST_DUE":
      return "amber" as const;
    case "REJECTED":
    case "SUSPENDED":
    case "DEACTIVATED":
    case "EXPIRED":
    case "CANCELLED":
    case "CHURNED":
      return "red" as const;
    default:
      return "slate" as const;
  }
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "AD";
}

function PaginationBar({
  page,
  totalItems,
  pageSize = PAGE_SIZE,
  onChange,
}: {
  page: number;
  totalItems: number;
  pageSize?: number;
  onChange: (next: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#F5F7FB]/60 px-4 py-3 text-xs text-[#64748B]">
      <span>
        Showing <strong className="text-[#172B45]">{start}</strong>–
        <strong className="text-[#172B45]">{end}</strong> of{" "}
        <strong className="text-[#172B45]">{totalItems}</strong>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#172B45] hover:bg-[#F5F7FB] disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="px-2 font-medium text-[#172B45] tabular-nums">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#172B45] hover:bg-[#F5F7FB] disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function AdminConsoleClient({ data }: { data: AdminConsoleData }) {
  const router = useRouter();
  const [section, setSection] = React.useState<SectionId>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [globalSearch, setGlobalSearch] = React.useState("");
  const { isDark, toggleTheme: toggleDarkMode } = useTheme();
  const [themeMounted, setThemeMounted] = React.useState(false);
  const darkMode = themeMounted ? isDark : false;
  const [busyId, setBusyId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setThemeMounted(true);
  }, []);

  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);
  const [signingOut, setSigningOut] = React.useState(false);
  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);

  // Notifications local state synced from server props
  const [notifications, setNotifications] = React.useState(data.notifications);
  React.useEffect(() => {
    setNotifications(data.notifications);
  }, [data.notifications]);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Confirmation dialog state
  const [confirmState, setConfirmState] = React.useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    destructive: boolean;
    action: () => Promise<void>;
  } | null>(null);

  // User edit modal
  const [editingUser, setEditingUser] = React.useState<AdminConsoleData["users"][number] | null>(null);
  const [userForm, setUserForm] = React.useState({ name: "", jobTitle: "", phone: "" });
  const [userSaving, setUserSaving] = React.useState(false);
  const [userRoleFilter, setUserRoleFilter] = React.useState("");
  const [userStatusFilter, setUserStatusFilter] = React.useState("");
  const [userSortAsc, setUserSortAsc] = React.useState(false);
  const [userPage, setUserPage] = React.useState(1);

  // Org CRUD + View Profile modals
  const [orgModalOpen, setOrgModalOpen] = React.useState(false);
  const [editingOrg, setEditingOrg] = React.useState<AdminConsoleData["organizations"][number] | null>(null);
  const [viewingOrg, setViewingOrg] = React.useState<AdminConsoleData["organizations"][number] | null>(null);
  const [orgForm, setOrgForm] = React.useState({
    name: "",
    industry: "",
    size: "",
    website: "",
    status: "ACTIVE",
  });
  const [orgSaving, setOrgSaving] = React.useState(false);
  const [orgStatusFilter, setOrgStatusFilter] = React.useState("");
  const [orgSortAsc, setOrgSortAsc] = React.useState(false);
  const [orgPage, setOrgPage] = React.useState(1);

  // Trials filter/page
  const [trialStatusFilter, setTrialStatusFilter] = React.useState("");
  const [trialPage, setTrialPage] = React.useState(1);

  // Ecosystem filter
  const [ecoTab, setEcoTab] = React.useState<"all" | "partner" | "vendor" | "support">("all");

  // Contact filter
  const [contactStatusFilter, setContactStatusFilter] = React.useState("");

  // Audit filters
  const [auditActionFilter, setAuditActionFilter] = React.useState("");
  const [auditDateFrom, setAuditDateFrom] = React.useState("");
  const [auditDateTo, setAuditDateTo] = React.useState("");
  const [auditPage, setAuditPage] = React.useState(1);

  // Health probe state
  const [healthProbing, setHealthProbing] = React.useState(false);
  const [healthResult, setHealthResult] = React.useState<{
    checkedAt: string;
    healthStatus: number;
    healthLatencyMs: number;
    healthJson: Record<string, unknown>;
    readyStatus: number;
    readyJson: Record<string, unknown>;
  } | null>(null);

  const profileRef = React.useRef<HTMLDivElement>(null);
  const notifRef = React.useRef<HTMLDivElement>(null);

  // Close mobile drawer / popovers on Escape
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close popovers on outside click
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Reset pagination when search/section changes
  React.useEffect(() => {
    setUserPage(1);
    setOrgPage(1);
    setTrialPage(1);
    setAuditPage(1);
  }, [globalSearch, section]);

  const navigateSection = (id: SectionId) => {
    setSection(id);
    setMobileMenuOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
    if (id === "health" && !healthResult) {
      void runHealthProbe();
    }
  };

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  async function mutate(
    id: string,
    url: string,
    body: Record<string, unknown>,
    successMsg: string
  ) {
    setBusyId(id);
    setToast(null);
    try {
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: "error", message: json.error ?? "Update failed." });
      } else {
        setToast({ type: "success", message: successMsg });
        router.refresh();
      }
    } catch {
      setToast({ type: "error", message: "Network error during update." });
    } finally {
      setBusyId(null);
    }
  }

  async function markNotificationRead(id?: string) {
    const res = await fetch("/api/hrms/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : {}),
    });
    if (res.ok) {
      setNotifications((prev) =>
        prev.map((n) => (!id || n.id === id ? { ...n, isRead: true } : n))
      );
      setToast({
        type: "success",
        message: id ? "Notification marked as read." : "All notifications marked as read.",
      });
    }
  }

  async function runHealthProbe() {
    setHealthProbing(true);
    try {
      const t0 = performance.now();
      const [hRes, rRes] = await Promise.all([
        fetch("/api/health", { cache: "no-store" }),
        fetch("/api/ready", { cache: "no-store" }),
      ]);
      const healthLatencyMs = Math.round(performance.now() - t0);
      const [healthJson, readyJson] = await Promise.all([
        hRes.json().catch(() => ({})),
        rRes.json().catch(() => ({})),
      ]);
      setHealthResult({
        checkedAt: new Date().toISOString(),
        healthStatus: hRes.status,
        healthLatencyMs,
        healthJson,
        readyStatus: rRes.status,
        readyJson,
      });
    } catch {
      setToast({ type: "error", message: "Unable to reach health probe endpoints." });
    } finally {
      setHealthProbing(false);
    }
  }

  function openCreateOrg() {
    setEditingOrg(null);
    setOrgForm({ name: "", industry: "", size: "", website: "", status: "ACTIVE" });
    setOrgModalOpen(true);
  }

  function openEditOrg(org: AdminConsoleData["organizations"][number]) {
    setEditingOrg(org);
    setOrgForm({
      name: org.name,
      industry: org.industry ?? "",
      size: org.size ?? "",
      website: org.website ?? "",
      status: org.status,
    });
    setOrgModalOpen(true);
  }

  async function saveOrganization(e: React.FormEvent) {
    e.preventDefault();
    setOrgSaving(true);
    setToast(null);
    try {
      const isEdit = Boolean(editingOrg);
      const res = await fetch(
        isEdit ? `/api/admin/organizations/${editingOrg!.id}` : "/api/admin/organizations",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: orgForm.name,
            industry: orgForm.industry || (isEdit ? null : undefined),
            size: orgForm.size || (isEdit ? null : undefined),
            website: orgForm.website || (isEdit ? null : undefined),
            status: orgForm.status,
          }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: "error", message: json.error ?? "Failed to save organization." });
      } else {
        setToast({
          type: "success",
          message: isEdit ? `Updated ${orgForm.name}` : `Created ${orgForm.name}`,
        });
        setOrgModalOpen(false);
        router.refresh();
      }
    } catch {
      setToast({ type: "error", message: "Network error while saving organization." });
    } finally {
      setOrgSaving(false);
    }
  }

  async function saveUserProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!editingUser) return;
    setUserSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userForm.name,
          jobTitle: userForm.jobTitle || null,
          phone: userForm.phone || null,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: "error", message: json.error ?? "Failed to update user." });
      } else {
        setToast({ type: "success", message: `Updated ${userForm.name}` });
        setEditingUser(null);
        router.refresh();
      }
    } finally {
      setUserSaving(false);
    }
  }

  function requestConfirm(opts: {
    title: string;
    message: string;
    confirmLabel: string;
    destructive?: boolean;
    action: () => Promise<void>;
  }) {
    setConfirmState({
      open: true,
      title: opts.title,
      message: opts.message,
      confirmLabel: opts.confirmLabel,
      destructive: opts.destructive ?? true,
      action: opts.action,
    });
  }

  const needle = globalSearch.trim().toLowerCase();

  // Filtered datasets
  const filteredUsers = data.users
    .filter((u) => {
      if (userRoleFilter && u.roleSlug !== userRoleFilter) return false;
      if (userStatusFilter && u.status !== userStatusFilter) return false;
      if (!needle) return true;
      return (
        u.name.toLowerCase().includes(needle) ||
        u.email.toLowerCase().includes(needle) ||
        u.roleSlug.toLowerCase().includes(needle) ||
        (u.organizationName ?? "").toLowerCase().includes(needle)
      );
    })
    .sort((a, b) =>
      userSortAsc ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt)
    );
  const pagedUsers = filteredUsers.slice((userPage - 1) * PAGE_SIZE, userPage * PAGE_SIZE);

  const filteredOrgs = data.organizations
    .filter((o) => {
      if (orgStatusFilter && o.status !== orgStatusFilter) return false;
      if (!needle) return true;
      return (
        o.name.toLowerCase().includes(needle) ||
        o.slug.toLowerCase().includes(needle) ||
        (o.industry ?? "").toLowerCase().includes(needle)
      );
    })
    .sort((a, b) =>
      orgSortAsc ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt)
    );
  const pagedOrgs = filteredOrgs.slice((orgPage - 1) * PAGE_SIZE, orgPage * PAGE_SIZE);

  const filteredTrials = data.trials.filter((t) => {
    if (trialStatusFilter && t.status !== trialStatusFilter) return false;
    if (!needle) return true;
    return (
      t.companyName.toLowerCase().includes(needle) ||
      t.contactName.toLowerCase().includes(needle) ||
      t.contactEmail.toLowerCase().includes(needle)
    );
  });
  const pagedTrials = filteredTrials.slice((trialPage - 1) * PAGE_SIZE, trialPage * PAGE_SIZE);

  const filteredContacts = data.contacts.filter((c) => {
    if (contactStatusFilter && c.status !== contactStatusFilter) return false;
    if (!needle) return true;
    return (
      c.subject.toLowerCase().includes(needle) ||
      c.fullName.toLowerCase().includes(needle) ||
      c.email.toLowerCase().includes(needle) ||
      (c.company ?? "").toLowerCase().includes(needle)
    );
  });

  const auditActions = Array.from(new Set(data.auditLogs.map((l) => l.action))).sort();
  const filteredAudit = data.auditLogs.filter((l) => {
    if (auditActionFilter && l.action !== auditActionFilter) return false;
    if (auditDateFrom && l.createdAt.slice(0, 10) < auditDateFrom) return false;
    if (auditDateTo && l.createdAt.slice(0, 10) > auditDateTo) return false;
    if (!needle) return true;
    return (
      l.action.toLowerCase().includes(needle) ||
      l.entityType.toLowerCase().includes(needle) ||
      (l.actorEmail ?? "").toLowerCase().includes(needle) ||
      (l.entityId ?? "").toLowerCase().includes(needle)
    );
  });
  const pagedAudit = filteredAudit.slice((auditPage - 1) * PAGE_SIZE, auditPage * PAGE_SIZE);

  const badgeCounts: Partial<Record<SectionId, number>> = {
    contacts: data.metrics.newContacts || undefined,
    ecosystem: data.metrics.pendingApprovals || undefined,
    notifications: unreadCount || undefined,
  };

  const renderSidebarContent = (isMobile: boolean) => {
    const compact = !isMobile && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col bg-[#10243D] text-slate-200 select-none">
        {/* Brand Header */}
        <div className={cn("flex h-16 shrink-0 items-center border-b border-[#17365A]", compact ? "justify-center px-2" : "justify-between px-4")}>
          <button
            type="button"
            onClick={() => navigateSection("overview")}
            className="flex items-center gap-2.5 min-w-0 text-left"
          >
            <span className="brand-logo-plate flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-sm">
              <Image
                src="/images/global-hr-logo.png"
                alt="Global HR UK"
                width={36}
                height={36}
                className="h-full w-auto object-contain"
              />
            </span>
            {!compact && (
              <div className="leading-tight min-w-0">
                <span className="block text-sm font-bold tracking-tight text-white truncate">
                  Global HR UK
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-[#21A5E5] truncate">
                  Platform Administration
                </span>
              </div>
            )}
          </button>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-[#17365A] hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Groups (middle scrollable area) */}
        <nav
          aria-label="Admin Navigation"
          className="flex-1 min-h-0 overflow-y-auto sidebar-scroll px-2.5 py-3 space-y-3.5"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!compact && (
                <p className="px-2.5 mb-1 text-[10px] font-semibold tracking-[0.08em] text-slate-400">
                  {group.title}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  const count = badgeCounts[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateSection(item.id)}
                      title={compact ? item.label : undefined}
                      className={cn(
                        "relative flex w-full items-center rounded-lg text-[13px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#21A5E5]",
                        compact ? "justify-center px-2 py-2" : "justify-between px-2.5 py-1.5",
                        active
                          ? "bg-[#087CC1] text-white shadow-sm"
                          : "text-slate-300 hover:bg-[#17365A] hover:text-white"
                      )}
                    >
                      {active && !compact && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#21A5E5]" />
                      )}
                      <span className={cn("flex items-center min-w-0", compact ? "" : "gap-2.5")}>
                        <Icon className="h-4 w-4 shrink-0" />
                        {!compact && <span className="truncate">{item.label}</span>}
                      </span>
                      {!compact && count !== undefined && count > 0 && (
                        <span
                          className={cn(
                            "ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                            active
                              ? "bg-white/20 text-white"
                              : "bg-[#087CC1]/30 text-[#21A5E5]"
                          )}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Pinned Bottom QUICK ACCESS (always visible even on short laptop screens) */}
        <div className="shrink-0 border-t border-[#17365A] bg-[#0D1E33] px-2.5 py-2.5">
          {!compact && (
            <p className="px-2.5 mb-1 text-[10px] font-semibold tracking-[0.08em] text-slate-400">
              QUICK ACCESS
            </p>
          )}
          <div className="space-y-0.5">
            <Link
              href="/hrms"
              title={compact ? "Enterprise HRMS" : undefined}
              className={cn(
                "flex items-center rounded-lg text-[13px] font-medium text-slate-300 hover:bg-[#17365A] hover:text-white transition-colors",
                compact ? "justify-center px-2 py-2" : "gap-2.5 px-2.5 py-1.5"
              )}
            >
              <Briefcase className="h-4 w-4 shrink-0" />
              {!compact && <span className="truncate">Enterprise HRMS</span>}
            </Link>
            <Link
              href="/dashboard"
              title={compact ? "My Workspace" : undefined}
              className={cn(
                "flex items-center rounded-lg text-[13px] font-medium text-slate-300 hover:bg-[#17365A] hover:text-white transition-colors",
                compact ? "justify-center px-2 py-2" : "gap-2.5 px-2.5 py-1.5"
              )}
            >
              <Home className="h-4 w-4 shrink-0" />
              {!compact && <span className="truncate">My Workspace</span>}
            </Link>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              title={compact ? "Sign Out" : undefined}
              className={cn(
                "flex w-full items-center rounded-lg text-[13px] font-medium text-slate-300 hover:bg-red-500/20 hover:text-red-200 transition-colors disabled:opacity-50",
                compact ? "justify-center px-2 py-2" : "gap-2.5 px-2.5 py-1.5"
              )}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!compact && <span>{signingOut ? "Signing out..." : "Sign Out"}</span>}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const activeMeta = SECTION_META[section];

  return (
    <div
      className={cn(
        "min-h-screen bg-[#F5F7FB] text-[#172B45] transition-colors duration-200",
        darkMode && "admin-dark"
      )}
    >
      {/* Desktop Fixed Full-Height Sidebar (never clips or scrolls away) */}
      <aside
        className={cn(
          "hidden lg:block fixed inset-y-0 left-0 z-40 h-dvh transition-[width] duration-200 ease-out border-r border-[#17365A]",
          sidebarCollapsed ? "w-[72px]" : "w-[260px]"
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-In Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-[#0B1220]/65 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="animate-drawer-in-left fixed inset-y-0 left-0 z-50 h-dvh w-[272px] max-w-[85vw] shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area offset for fixed sidebar */}
      <div
        className={cn(
          "flex min-w-0 min-h-screen flex-col transition-[padding] duration-200 ease-out",
          sidebarCollapsed ? "lg:pl-[72px]" : "lg:pl-[260px]"
        )}
      >
        {/* Sticky Enterprise Top Header */}
        <header className="sticky top-0 z-30 h-16 border-b border-[#E2E8F0] bg-white px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#172B45] hover:bg-[#F5F7FB] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:bg-[#F5F7FB] hover:text-[#172B45]"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2 text-xs min-w-0">
              <span className="font-medium text-[#64748B] truncate">Platform Administration</span>
              <span className="text-[#CBD5E1]">/</span>
              <span className="font-semibold text-[#172B45] truncate">{activeMeta.label}</span>
            </nav>
            <span className="sm:hidden text-sm font-semibold text-[#172B45] truncate">
              {activeMeta.label}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Global Search */}
            <div className="relative hidden md:block w-56 lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search users, orgs, logs..."
                aria-label="Global admin search"
                className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-[#F5F7FB] pl-9 pr-3 text-xs text-[#172B45] placeholder:text-[#64748B] focus:border-[#087CC1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#087CC1]/15"
              />
            </div>

            {/* Dark / Light Mode Toggle (matching Notification box style) */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#087CC1]/50 hover:bg-[#F5F7FB] hover:text-[#172B45] transition-all duration-150"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Open admin notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F5F7FB] hover:text-[#172B45]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#087CC1] px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="animate-dropdown-in absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-[#E2E8F0] bg-white shadow-xl z-40 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
                    <span className="text-xs font-semibold text-[#172B45]">
                      Notifications ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead()}
                        className="text-[11px] font-semibold text-[#087CC1] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0]">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[#64748B]">
                        No notifications for this account.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          className={cn("px-4 py-3 text-xs", n.isRead ? "bg-white" : "bg-[#F0F8FF]")}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-[#172B45]">{n.title}</p>
                            {!n.isRead && (
                              <button
                                type="button"
                                onClick={() => markNotificationRead(n.id)}
                                className="text-[10px] font-semibold text-[#087CC1] shrink-0"
                              >
                                Read
                              </button>
                            )}
                          </div>
                          <p className="mt-0.5 text-[#64748B] leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateSection("notifications")}
                    className="block w-full border-t border-[#E2E8F0] bg-[#F5F7FB] py-2 text-center text-xs font-semibold text-[#087CC1] hover:bg-[#EDF2F7]"
                  >
                    View all notifications
                  </button>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label="Open admin profile menu"
                className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white pl-1.5 pr-2.5 py-1 hover:bg-[#F5F7FB]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#10243D] text-[11px] font-bold text-white">
                  {getInitials(data.currentUser.name)}
                </span>
                <span className="hidden sm:block text-left leading-tight">
                  <span className="block text-xs font-semibold text-[#172B45] max-w-[120px] truncate">
                    {data.currentUser.name}
                  </span>
                  <span className="block text-[10px] text-[#64748B] truncate">
                    {data.currentUser.roleLabel}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#64748B] hidden sm:block" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E2E8F0] bg-white shadow-xl z-40 py-1.5 text-xs">
                  <div className="border-b border-[#E2E8F0] px-3.5 py-2.5">
                    <p className="font-semibold text-[#172B45] truncate">{data.currentUser.name}</p>
                    <p className="text-[#64748B] truncate">{data.currentUser.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateSection("settings")}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-[#172B45] hover:bg-[#F5F7FB]"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#64748B]" /> Account &amp; Settings
                  </button>
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2 px-3.5 py-2 text-[#172B45] hover:bg-[#F5F7FB]"
                  >
                    <Home className="h-3.5 w-3.5 text-[#64748B]" /> My Workspace
                  </Link>
                  <Link
                    href="/hrms"
                    className="flex items-center gap-2 px-3.5 py-2 text-[#172B45] hover:bg-[#F5F7FB]"
                  >
                    <Briefcase className="h-3.5 w-3.5 text-[#64748B]" /> Enterprise HRMS
                  </Link>
                  <div className="my-1 border-t border-[#E2E8F0]" />
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 px-3.5 py-2 font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto space-y-6">
          {toast && (
            <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
          )}

          {/* Section Title Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              {section === "overview" && (
                <p className="text-xs font-semibold uppercase tracking-wider text-[#087CC1] mb-0.5">
                  Platform Administration
                </p>
              )}
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#172B45]">
                {section === "overview"
                  ? `Welcome back, ${data.currentUser.name.split(" ")[0]}`
                  : activeMeta.label}
              </h1>
              <p className="mt-1 text-sm text-[#64748B]">{activeMeta.desc}</p>
            </div>
            {section === "overview" && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigateSection("health")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#172B45] hover:bg-[#F5F7FB]"
                >
                  <HeartPulse className="h-3.5 w-3.5 text-[#087CC1]" /> System Health
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigateSection("organizations");
                    openCreateOrg();
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#10243D] px-4 text-xs font-semibold text-white hover:bg-[#17365A]"
                >
                  <PlusCircle className="h-3.5 w-3.5" /> New Organization
                </button>
              </div>
            )}
            {section === "organizations" && (
              <button
                type="button"
                onClick={openCreateOrg}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#087CC1] px-4 text-xs font-semibold text-white hover:bg-[#0669A4] shrink-0"
              >
                <PlusCircle className="h-3.5 w-3.5" /> New Organization
              </button>
            )}
            {section === "health" && (
              <button
                type="button"
                disabled={healthProbing}
                onClick={runHealthProbe}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#087CC1] px-4 text-xs font-semibold text-white hover:bg-[#0669A4] disabled:opacity-60 shrink-0"
              >
                <RefreshCw className={cn("h-3.5 w-3.5", healthProbing && "animate-spin")} />
                {healthProbing ? "Checking..." : "Run Live Probe"}
              </button>
            )}
            {section === "notifications" && unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markNotificationRead()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#172B45] hover:bg-[#F5F7FB] shrink-0"
              >
                <CheckCheck className="h-3.5 w-3.5 text-[#087CC1]" /> Mark All Read
              </button>
            )}
          </div>

          {/* Mobile Search */}
          <div className="relative md:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search users, orgs, trials, audit logs..."
              className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 text-sm focus:border-[#087CC1] focus:outline-none"
            />
          </div>

          {/* ======================= OVERVIEW ======================= */}
          {section === "overview" && (
            <div className="space-y-6">
              {/* 8 Enterprise KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: "Total Users", value: data.metrics.totalUsers, desc: "Registered accounts", target: "users" as SectionId, icon: Users },
                  { label: "Total Organizations", value: data.metrics.totalOrganizations, desc: `${data.metrics.totalEmployees} employees across tenants`, target: "organizations" as SectionId, icon: Building2 },
                  { label: "Active Organizations", value: data.metrics.activeOrganizations, desc: `${data.metrics.pendingOrganizations} in trial status`, target: "organizations" as SectionId, icon: CheckCircle2 },
                  { label: "Active Trials", value: data.metrics.activeTrials, desc: `${data.metrics.expiredTrials} expired`, target: "trials" as SectionId, icon: CalendarClock },
                  { label: "Paid Subscriptions", value: data.metrics.paidSubscriptions, desc: `${data.metrics.activeSubscriptions} total active subs`, target: "billing" as SectionId, icon: CreditCard },
                  { label: "Total Partners", value: data.metrics.totalPartners, desc: `${data.metrics.totalVendors} vendors · ${data.metrics.totalSupport} support`, target: "ecosystem" as SectionId, icon: Handshake },
                  { label: "Pending Enquiries", value: data.metrics.newContacts, desc: `${data.contacts.length} total inbound messages`, target: "contacts" as SectionId, icon: Mail },
                  { label: "Security Events", value: data.metrics.securityEventsCount, desc: `${data.auditLogs.length} recent audit logs`, target: "security" as SectionId, icon: ShieldAlert },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => navigateSection(card.target)}
                      className="text-left rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(16,36,61,0.04)] hover:border-[#087CC1] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#64748B]">{card.label}</span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F7FB] text-[#087CC1] group-hover:bg-[#087CC1] group-hover:text-white transition-colors">
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-3 text-2xl font-bold text-[#172B45] tabular-nums">
                        {card.value}
                      </p>
                      <p className="mt-1 text-[11px] text-[#64748B] truncate">{card.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Real PostgreSQL Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <BarTrendChart
                  title="User Registrations (6 months)"
                  subtitle="Monthly new account registrations"
                  data={data.charts.userRegistrations}
                  accentColor="#087CC1"
                />
                <BarTrendChart
                  title="Organization Growth (6 months)"
                  subtitle="Monthly new tenant organisations"
                  data={data.charts.organizationGrowth}
                  accentColor="#10243D"
                />
                <SubscriptionBreakdown
                  title="Subscription Overview"
                  subtitle="Live status distribution across tenants"
                  segments={data.charts.subscriptionBreakdown}
                />
              </div>

              {/* Activity & Approvals Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Recent Platform Activity */}
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-2">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-[#172B45]">Recent Platform Activity</h2>
                    <button
                      type="button"
                      onClick={() => navigateSection("audit")}
                      className="text-xs font-semibold text-[#087CC1] hover:underline"
                    >
                      View all logs
                    </button>
                  </div>
                  <div className="divide-y divide-[#E2E8F0] text-xs">
                    {data.auditLogs.slice(0, 7).map((log) => (
                      <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono font-semibold text-[#17365A] truncate">{log.action}</p>
                          <p className="text-[#64748B] truncate">
                            {log.entityType} · {log.actorEmail ?? "System / Guest"}
                          </p>
                        </div>
                        <span className="text-[11px] text-[#64748B] shrink-0 tabular-nums">
                          {formatDateTime(log.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* System Health + Pending Approvals */}
                <div className="space-y-5">
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-sm font-semibold text-[#172B45]">System Health Indicators</h2>
                      <button
                        type="button"
                        onClick={() => navigateSection("integrations")}
                        className="text-xs font-semibold text-[#087CC1] hover:underline"
                      >
                        Details
                      </button>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      {[
                        { label: "PostgreSQL", ok: data.systemStatus.database },
                        { label: "Auth Signing Secret", ok: data.systemStatus.authSecret },
                        { label: "Resend Email", ok: data.systemStatus.email },
                        { label: "Stripe Billing", ok: data.systemStatus.stripe },
                        { label: "S3 / R2 Storage", ok: data.systemStatus.storage },
                        { label: "Upstash Redis", ok: data.systemStatus.redis },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center justify-between">
                          <span className="text-[#475569]">{item.label}</span>
                          <Badge variant={item.ok ? "green" : "amber"}>
                            {item.ok ? "READY" : "UNSET"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <h2 className="text-sm font-semibold text-[#172B45] mb-3">Pending Approvals</h2>
                    <div className="space-y-2 text-xs">
                      <button
                        type="button"
                        onClick={() => navigateSection("ecosystem")}
                        className="flex w-full items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2.5 hover:bg-[#F5F7FB]"
                      >
                        <span className="text-[#172B45] font-medium">Ecosystem Applications</span>
                        <Badge variant={data.metrics.pendingApprovals > 0 ? "amber" : "green"}>
                          {data.metrics.pendingApprovals}
                        </Badge>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateSection("contacts")}
                        className="flex w-full items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2.5 hover:bg-[#F5F7FB]"
                      >
                        <span className="text-[#172B45] font-medium">New Contact Enquiries</span>
                        <Badge variant={data.metrics.newContacts > 0 ? "amber" : "green"}>
                          {data.metrics.newContacts}
                        </Badge>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Registrations */}
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-[#172B45]">Recent Registrations</h2>
                  <button
                    type="button"
                    onClick={() => navigateSection("trials")}
                    className="text-xs font-semibold text-[#087CC1] hover:underline"
                  >
                    Manage trials
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead className="border-b border-[#E2E8F0] text-[11px] uppercase text-[#64748B]">
                      <tr>
                        <th className="py-2.5 pr-4">Company</th>
                        <th className="py-2.5 px-4">Contact</th>
                        <th className="py-2.5 px-4">Source</th>
                        <th className="py-2.5 px-4">Expires</th>
                        <th className="py-2.5 pl-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {data.trials.slice(0, 5).map((tr) => (
                        <tr key={tr.id}>
                          <td className="py-2.5 pr-4 font-semibold text-[#172B45]">{tr.companyName}</td>
                          <td className="py-2.5 px-4 text-[#64748B]">{tr.contactName} ({tr.contactEmail})</td>
                          <td className="py-2.5 px-4 font-mono text-[11px]">{tr.sourceForm}</td>
                          <td className="py-2.5 px-4 text-[#64748B]">{formatDate(tr.expiresAt)}</td>
                          <td className="py-2.5 pl-4 text-right">
                            <Badge variant={statusBadgeVariant(tr.status)}>{tr.status}</Badge>
                          </td>
                        </tr>
                      ))}
                      {data.trials.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-[#64748B]">
                            No trial registrations yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======================= USERS ======================= */}
          {section === "users" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  aria-label="Filter users by role"
                  className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs focus:border-[#087CC1] focus:outline-none"
                >
                  <option value="">All Roles</option>
                  {["SUPER_ADMIN", "ADMIN", "HR_MANAGER", "EMPLOYEE", "VENDOR", "SUPPORT", "PARTNER"].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value)}
                  aria-label="Filter users by status"
                  className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs focus:border-[#087CC1] focus:outline-none"
                >
                  <option value="">All Statuses</option>
                  {["ACTIVE", "PENDING_VERIFICATION", "SUSPENDED", "DEACTIVATED"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setUserSortAsc((s) => !s)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F5F7FB] px-3 text-xs font-medium text-[#172B45] hover:bg-[#E2E8F0]/60"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  Sort: {userSortAsc ? "Name A–Z" : "Newest"}
                </button>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] text-left text-xs">
                    <thead className="bg-[#F5F7FB] border-b border-[#E2E8F0] uppercase text-[11px] text-[#64748B]">
                      <tr>
                        <th className="py-3 px-4">User</th>
                        <th className="py-3 px-4">Organization</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Last Login</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {pagedUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-[#F5F7FB]/70">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#172B45]">{u.name}</p>
                            <p className="text-[#64748B]">{u.email}</p>
                          </td>
                          <td className="py-3 px-4 text-[#475569]">
                            {u.organizationName ?? "Platform"}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              aria-label={`Change role for ${u.email}`}
                              value={u.roleSlug}
                              disabled={busyId === u.id}
                              onChange={(e) =>
                                mutate(
                                  u.id,
                                  `/api/admin/users/${u.id}`,
                                  { roleSlug: e.target.value },
                                  `Updated role for ${u.email}`
                                )
                              }
                              className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2 text-xs"
                            >
                              {["SUPER_ADMIN", "ADMIN", "HR_MANAGER", "EMPLOYEE", "VENDOR", "SUPPORT", "PARTNER"].map((r) => (
                                <option
                                  key={r}
                                  value={r}
                                  disabled={r === "SUPER_ADMIN" && data.currentRole !== "SUPER_ADMIN"}
                                >
                                  {r}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant={statusBadgeVariant(u.status)}>{u.status}</Badge>
                          </td>
                          <td className="py-3 px-4 text-[#64748B] tabular-nums">
                            {formatDate(u.lastLoginAt)}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingUser(u);
                                setUserForm({
                                  name: u.name,
                                  jobTitle: u.jobTitle ?? "",
                                  phone: u.phone ?? "",
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] px-2.5 py-1 text-[11px] font-semibold text-[#172B45] hover:bg-[#F5F7FB]"
                            >
                              <Pencil className="h-3 w-3" /> Edit
                            </button>
                            {u.status === "ACTIVE" ? (
                              <button
                                type="button"
                                disabled={busyId === u.id || u.id === data.currentUser.id}
                                title={
                                  u.id === data.currentUser.id
                                    ? "You cannot deactivate your own active admin account"
                                    : undefined
                                }
                                onClick={() =>
                                  requestConfirm({
                                    title: "Deactivate User",
                                    message: `Deactivate ${u.email}? They will no longer be able to sign in until reactivated.`,
                                    confirmLabel: "Deactivate",
                                    action: () =>
                                      mutate(
                                        u.id,
                                        `/api/admin/users/${u.id}`,
                                        { status: "DEACTIVATED" },
                                        `Deactivated ${u.email}`
                                      ),
                                  })
                                }
                                className="rounded-md border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                Deactivate
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busyId === u.id}
                                onClick={() =>
                                  mutate(
                                    u.id,
                                    `/api/admin/users/${u.id}`,
                                    { status: "ACTIVE" },
                                    `Activated ${u.email}`
                                  )
                                }
                                className="rounded-md border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                              >
                                Activate
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {pagedUsers.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-[#64748B]">
                            No users match your search or filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationBar page={userPage} totalItems={filteredUsers.length} onChange={setUserPage} />
              </div>
            </div>
          )}

          {/* ======================= ORGANIZATIONS ======================= */}
          {section === "organizations" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <select
                  value={orgStatusFilter}
                  onChange={(e) => setOrgStatusFilter(e.target.value)}
                  aria-label="Filter organizations by status"
                  className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs"
                >
                  <option value="">All Statuses</option>
                  {["ACTIVE", "TRIAL", "SUSPENDED", "CHURNED"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setOrgSortAsc((s) => !s)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F5F7FB] px-3 text-xs font-medium text-[#172B45]"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  Sort: {orgSortAsc ? "Name A–Z" : "Newest"}
                </button>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] text-left text-xs">
                    <thead className="bg-[#F5F7FB] border-b border-[#E2E8F0] uppercase text-[11px] text-[#64748B]">
                      <tr>
                        <th className="py-3 px-4">Organization</th>
                        <th className="py-3 px-4">Industry / Size</th>
                        <th className="py-3 px-4">Plan</th>
                        <th className="py-3 px-4">Members</th>
                        <th className="py-3 px-4">Employees</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {pagedOrgs.map((org) => (
                        <tr key={org.id} className="hover:bg-[#F5F7FB]/70">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#172B45]">{org.name}</p>
                            <p className="font-mono text-[11px] text-[#64748B]">{org.slug}</p>
                          </td>
                          <td className="py-3 px-4 text-[#475569]">
                            <p>{org.industry ?? "—"}</p>
                            <p className="text-[11px] text-[#64748B]">{org.size ?? ""}</p>
                          </td>
                          <td className="py-3 px-4 text-[#475569]">
                            {org.activePlanName ?? "Unassigned"}
                          </td>
                          <td className="py-3 px-4 tabular-nums">{org.membersCount}</td>
                          <td className="py-3 px-4 font-semibold text-[#17365A] tabular-nums">{org.employeesCount}</td>
                          <td className="py-3 px-4">
                            <Badge variant={statusBadgeVariant(org.status)}>{org.status}</Badge>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingOrg(org)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] px-2.5 py-1 text-[11px] font-semibold text-[#172B45] hover:bg-[#F5F7FB]"
                            >
                              <Eye className="h-3 w-3" /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditOrg(org)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] px-2.5 py-1 text-[11px] font-semibold text-[#172B45] hover:bg-[#F5F7FB]"
                            >
                              <Pencil className="h-3 w-3" /> Edit
                            </button>
                            {org.status === "SUSPENDED" ? (
                              <button
                                type="button"
                                disabled={busyId === org.id}
                                onClick={() =>
                                  mutate(org.id, `/api/admin/organizations/${org.id}`, { status: "ACTIVE" }, `Reactivated ${org.name}`)
                                }
                                className="rounded-md border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                              >
                                Reactivate
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busyId === org.id}
                                onClick={() =>
                                  requestConfirm({
                                    title: "Suspend Organization",
                                    message: `Suspend tenant "${org.name}"? Organization status will change to SUSPENDED and be recorded in the audit log.`,
                                    confirmLabel: "Suspend Tenant",
                                    action: () =>
                                      mutate(org.id, `/api/admin/organizations/${org.id}`, { status: "SUSPENDED" }, `Suspended ${org.name}`),
                                  })
                                }
                                className="rounded-md border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                              >
                                Suspend
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {pagedOrgs.length === 0 && (
                        <tr>
                          <td colSpan={7} className="py-10 text-center text-[#64748B]">
                            No organizations match your filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationBar page={orgPage} totalItems={filteredOrgs.length} onChange={setOrgPage} />
              </div>
            </div>
          )}

          {/* ======================= TRIALS ======================= */}
          {section === "trials" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <select
                  value={trialStatusFilter}
                  onChange={(e) => setTrialStatusFilter(e.target.value)}
                  aria-label="Filter trials by status"
                  className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs"
                >
                  <option value="">All Statuses</option>
                  {["ACTIVE", "CONVERTED", "EXPIRED", "CANCELLED"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-xs">
                    <thead className="bg-[#F5F7FB] border-b border-[#E2E8F0] uppercase text-[11px] text-[#64748B]">
                      <tr>
                        <th className="py-3 px-4">Company &amp; Contact</th>
                        <th className="py-3 px-4">Source Form</th>
                        <th className="py-3 px-4">Started</th>
                        <th className="py-3 px-4">Expires</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {pagedTrials.map((tr) => (
                        <tr key={tr.id} className="hover:bg-[#F5F7FB]/70">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-[#172B45]">{tr.companyName}</p>
                            <p className="text-[#64748B]">{tr.contactName} ({tr.contactEmail})</p>
                          </td>
                          <td className="py-3 px-4">
                            <span className="rounded bg-[#F5F7FB] border border-[#E2E8F0] px-2 py-0.5 font-mono text-[11px]">{tr.sourceForm}</span>
                          </td>
                          <td className="py-3 px-4 text-[#64748B]">{formatDate(tr.startedAt)}</td>
                          <td className="py-3 px-4 font-medium text-[#172B45]">{formatDate(tr.expiresAt)}</td>
                          <td className="py-3 px-4">
                            <Badge variant={statusBadgeVariant(tr.status)}>{tr.status}</Badge>
                          </td>
                          <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              disabled={busyId === tr.id}
                              onClick={() => mutate(tr.id, `/api/admin/trials/${tr.id}`, { extendDays: 14 }, `Extended ${tr.companyName} by 14 days`)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#087CC1] px-2.5 py-1 text-[11px] font-semibold text-[#087CC1] hover:bg-sky-50"
                            >
                              <PlusCircle className="h-3 w-3" /> +14d
                            </button>
                            {tr.status !== "CONVERTED" && (
                              <button
                                type="button"
                                disabled={busyId === tr.id}
                                onClick={() => mutate(tr.id, `/api/admin/trials/${tr.id}`, { status: "CONVERTED" }, `Marked ${tr.companyName} as converted`)}
                                className="rounded-md border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                              >
                                Convert
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {pagedTrials.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-[#64748B]">
                            No trial records match your filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationBar page={trialPage} totalItems={filteredTrials.length} onChange={setTrialPage} />
              </div>
            </div>
          )}

          {/* ======================= PLANS & SUBSCRIPTIONS ======================= */}
          {section === "plans" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {data.plans.map((p) => (
                  <div key={p.id} className="rounded-xl border border-[#E2E8F0] bg-white p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-[#172B45]">{p.name}</h3>
                        <Badge variant={p.isActive ? "green" : "slate"}>
                          {p.isActive ? "ACTIVE" : "INACTIVE"}
                        </Badge>
                      </div>
                      <p className="mt-2 text-2xl font-extrabold text-[#10243D]">
                        {p.isCustomPricing
                          ? "Custom Quote"
                          : formatPriceCents(p.monthlyPriceCents, p.currency)}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        Slug: <span className="font-mono">{p.slug}</span> · {p.trialDurationDays}d trial
                      </p>
                      <div className="mt-3 flex gap-4 text-xs text-[#475569]">
                        <span><strong>{p.subscriptionsCount}</strong> subscription(s)</span>
                        <span><strong>{p.trialsCount}</strong> trial(s)</span>
                      </div>
                    </div>
                    {data.currentRole === "SUPER_ADMIN" && (
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => mutate(p.id, `/api/admin/plans/${p.id}`, { isActive: !p.isActive }, `Toggled ${p.name}`)}
                        className="mt-4 h-9 w-full rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#172B45] hover:bg-[#F5F7FB]"
                      >
                        {p.isActive ? "Disable Plan" : "Enable Plan"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="border-b border-[#E2E8F0] px-5 py-3.5">
                  <h2 className="text-sm font-semibold text-[#172B45]">Tenant Subscriptions ({data.subscriptions.length})</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-xs">
                    <thead className="bg-[#F5F7FB] border-b border-[#E2E8F0] uppercase text-[11px] text-[#64748B]">
                      <tr>
                        <th className="py-3 px-4">Organization</th>
                        <th className="py-3 px-4">Plan</th>
                        <th className="py-3 px-4">Interval</th>
                        <th className="py-3 px-4">Period Ends</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {data.subscriptions.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-4 font-semibold text-[#172B45]">{s.organizationName}</td>
                          <td className="py-3 px-4 text-[#475569]">{s.planName}</td>
                          <td className="py-3 px-4 font-mono text-[11px]">{s.billingInterval}</td>
                          <td className="py-3 px-4 text-[#64748B]">{formatDate(s.currentPeriodEnd)}</td>
                          <td className="py-3 px-4 text-right">
                            <Badge variant={statusBadgeVariant(s.status)}>{s.status}</Badge>
                          </td>
                        </tr>
                      ))}
                      {data.subscriptions.length === 0 && (
                        <tr><td colSpan={5} className="py-8 text-center text-[#64748B]">No subscriptions recorded yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======================= BILLING & PAYMENTS ======================= */}
          {section === "billing" && (
            <div className="space-y-5">
              {!data.systemStatus.stripe && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5 text-amber-600" />
                  <div>
                    <p className="font-semibold">Stripe Payment Gateway Not Configured</p>
                    <p className="mt-0.5 leading-relaxed">
                      Set <code className="font-mono">STRIPE_SECRET_KEY</code> and{" "}
                      <code className="font-mono">STRIPE_WEBHOOK_SECRET</code> to enable live checkout sessions and verified billing webhooks.
                    </p>
                  </div>
                </div>
              )}
              <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="border-b border-[#E2E8F0] px-5 py-3.5 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#172B45]">Billing &amp; Subscription Ledger</h2>
                  <Badge variant={data.systemStatus.stripe ? "green" : "amber"}>
                    Stripe: {data.systemStatus.stripe ? "CONFIGURED" : "UNSET"}
                  </Badge>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead className="bg-[#F5F7FB] border-b border-[#E2E8F0] uppercase text-[11px] text-[#64748B]">
                      <tr>
                        <th className="py-3 px-4">Tenant</th>
                        <th className="py-3 px-4">Plan</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">External ID</th>
                        <th className="py-3 px-4">Renewal / End</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {data.subscriptions.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-4 font-semibold text-[#172B45]">{s.organizationName}</td>
                          <td className="py-3 px-4">{s.planName}</td>
                          <td className="py-3 px-4 font-medium">
                            {s.isCustomPricing
                              ? "Custom Quote"
                              : formatPriceCents(s.amountCents, s.currency)}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-[#64748B]">
                            {s.externalSubId ?? "—"}
                          </td>
                          <td className="py-3 px-4 text-[#64748B]">{formatDate(s.currentPeriodEnd)}</td>
                          <td className="py-3 px-4 text-right">
                            <Badge variant={statusBadgeVariant(s.status)}>{s.status}</Badge>
                          </td>
                        </tr>
                      ))}
                      {data.subscriptions.length === 0 && (
                        <tr><td colSpan={6} className="py-8 text-center text-[#64748B]">No billing records yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======================= ECOSYSTEM ======================= */}
          {section === "ecosystem" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {([
                  { id: "all", label: "All Accounts" },
                  { id: "partner", label: `Partners (${data.partners.length})` },
                  { id: "vendor", label: `Vendors (${data.vendors.length})` },
                  { id: "support", label: `Support (${data.supportAccounts.length})` },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setEcoTab(t.id)}
                    className={cn(
                      "rounded-lg px-3.5 py-2 text-xs font-semibold border transition-colors",
                      ecoTab === t.id
                        ? "bg-[#10243D] text-white border-[#10243D]"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F5F7FB]"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {[
                {
                  title: "Partners",
                  type: "partner" as const,
                  rows: data.partners.map((p) => ({
                    id: p.id,
                    name: p.companyName,
                    detail: `${p.partnerCode} · ${p.region ?? "Global"} · ${p.userEmail}`,
                    status: p.status,
                  })),
                },
                {
                  title: "Vendors",
                  type: "vendor" as const,
                  rows: data.vendors.map((v) => ({
                    id: v.id,
                    name: v.companyName,
                    detail: `${v.category ?? "General"} · ${v.userEmail}`,
                    status: v.status,
                  })),
                },
                {
                  title: "Support Accounts",
                  type: "support" as const,
                  rows: data.supportAccounts.map((s) => ({
                    id: s.id,
                    name: s.companyName ?? "Independent Specialist",
                    detail: `${s.specialty ?? "Support"} · ${s.userEmail}`,
                    status: s.status,
                  })),
                },
              ]
                .filter((g) => ecoTab === "all" || ecoTab === g.type)
                .map((group) => (
                  <div key={group.type} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <h3 className="text-sm font-semibold text-[#172B45] mb-3">
                      {group.title} ({group.rows.length})
                    </h3>
                    {group.rows.length === 0 ? (
                      <p className="text-xs text-[#64748B]">No {group.title.toLowerCase()} registered yet.</p>
                    ) : (
                      <div className="divide-y divide-[#E2E8F0] text-xs">
                        {group.rows.map((row) => (
                          <div key={row.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="font-semibold text-[#172B45]">{row.name}</p>
                              <p className="text-[#64748B]">{row.detail}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={statusBadgeVariant(row.status)}>{row.status}</Badge>
                              <button
                                type="button"
                                disabled={busyId === row.id}
                                onClick={() => mutate(row.id, `/api/admin/applications/${group.type}/${row.id}`, { status: "APPROVED" }, `Approved ${row.name}`)}
                                className="inline-flex items-center gap-1 rounded-md border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                              >
                                <CheckCircle2 className="h-3 w-3" /> Approve
                              </button>
                              <button
                                type="button"
                                disabled={busyId === row.id}
                                onClick={() =>
                                  requestConfirm({
                                    title: `Reject ${group.title.slice(0, -1)}`,
                                    message: `Reject application for "${row.name}"?`,
                                    confirmLabel: "Reject",
                                    action: () =>
                                      mutate(row.id, `/api/admin/applications/${group.type}/${row.id}`, { status: "REJECTED" }, `Rejected ${row.name}`),
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                              >
                                <XCircle className="h-3 w-3" /> Reject
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}

          {/* ======================= CUSTOMER ENQUIRIES ======================= */}
          {section === "contacts" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <select
                  value={contactStatusFilter}
                  onChange={(e) => setContactStatusFilter(e.target.value)}
                  aria-label="Filter enquiries by status"
                  className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs"
                >
                  <option value="">All Statuses</option>
                  {["NEW", "IN_PROGRESS", "RESOLVED", "ARCHIVED"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              {filteredContacts.map((c) => (
                <div key={c.id} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#172B45]">{c.subject}</h3>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {c.fullName} · {c.email}
                        {c.company ? ` · ${c.company}` : ""} · {formatDateTime(c.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={statusBadgeVariant(c.status)}>{c.status}</Badge>
                      <select
                        aria-label={`Status for enquiry from ${c.email}`}
                        value={c.status}
                        disabled={busyId === c.id}
                        onChange={(e) => mutate(c.id, `/api/admin/contacts/${c.id}`, { status: e.target.value }, "Enquiry status updated")}
                        className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2 text-xs"
                      >
                        {["NEW", "IN_PROGRESS", "RESOLVED", "ARCHIVED"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-[#334155] whitespace-pre-line border-t border-[#E2E8F0] pt-3">
                    {c.message}
                  </p>
                </div>
              ))}
              {filteredContacts.length === 0 && (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
                  No contact enquiries match your filters.
                </div>
              )}
            </div>
          )}

          {/* ======================= ROLES & PERMISSIONS ======================= */}
          {section === "roles" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {data.roles.map((r) => (
                  <div key={r.id} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#172B45]">{r.name}</h3>
                      <Badge variant="blue">{r.usersCount} user(s)</Badge>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-[#087CC1]">{r.slug}</p>
                    <p className="mt-2 text-xs text-[#64748B] leading-relaxed">{r.description}</p>
                    <p className="mt-3 text-[11px] font-medium text-[#172B45]">
                      {r.permissionKeys.length} permission(s) granted
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3.5">
                  <div>
                    <h2 className="text-sm font-semibold text-[#172B45]">Server-Enforced Permission Matrix</h2>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      {data.currentRole === "SUPER_ADMIN"
                        ? "Click any cell to grant or revoke permissions immediately in PostgreSQL. SUPER_ADMIN is locked against lockout."
                        : "Read-only view. Only SUPER_ADMIN can edit role permissions."}
                    </p>
                  </div>
                  <Badge variant={data.currentRole === "SUPER_ADMIN" ? "blue" : "slate"}>
                    {data.currentRole === "SUPER_ADMIN" ? "Live Editing Enabled" : "Read Only"}
                  </Badge>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-xs">
                    <thead className="bg-[#F5F7FB] border-b border-[#E2E8F0] text-[10px] uppercase text-[#64748B]">
                      <tr>
                        <th className="sticky left-0 z-10 bg-[#F5F7FB] py-3 px-4 border-r border-[#E2E8F0]">Permission Key</th>
                        {data.roles.map((r) => (
                          <th key={r.id} className="py-3 px-2.5 text-center whitespace-nowrap">{r.slug.replace("_", " ")}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {data.permissions.map((perm) => (
                        <tr key={perm.id} className="group hover:bg-[#F5F7FB]/60">
                          <td className="sticky left-0 z-10 bg-white group-hover:bg-[#F5F7FB] py-2.5 px-4 font-mono text-[11px] text-[#172B45] border-r border-[#E2E8F0] whitespace-nowrap">{perm.key}</td>
                          {data.roles.map((r) => {
                            const granted = r.permissionKeys.includes(perm.key);
                            const canToggle =
                              data.currentRole === "SUPER_ADMIN" && r.slug !== "SUPER_ADMIN";
                            const cellKey = `perm:${r.id}:${perm.id}`;
                            return (
                              <td key={r.id} className="py-2 px-2.5 text-center">
                                {canToggle ? (
                                  <button
                                    type="button"
                                    disabled={busyId === cellKey}
                                    aria-label={`${granted ? "Revoke" : "Grant"} ${perm.key} for ${r.slug}`}
                                    aria-pressed={granted}
                                    onClick={async () => {
                                      setBusyId(cellKey);
                                      try {
                                        const res = await fetch("/api/admin/roles/permissions", {
                                          method: "PATCH",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify({
                                            roleId: r.id,
                                            permissionId: perm.id,
                                            granted: !granted,
                                          }),
                                        });
                                        const payload = (await res.json().catch(() => ({}))) as { error?: string };
                                        if (!res.ok) {
                                          setToast({ type: "error", message: payload.error ?? "Permission update failed." });
                                          return;
                                        }
                                        setToast({
                                          type: "success",
                                          message: `${!granted ? "Granted" : "Revoked"} ${perm.key} for ${r.slug}.`,
                                        });
                                        router.refresh();
                                      } catch {
                                        setToast({ type: "error", message: "Network error updating permission." });
                                      } finally {
                                        setBusyId(null);
                                      }
                                    }}
                                    className={cn(
                                      "inline-flex h-7 w-7 items-center justify-center rounded-md border transition-all disabled:opacity-50",
                                      granted
                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                        : "border-[#E2E8F0] bg-white text-[#94A3B8] hover:border-[#087CC1] hover:text-[#087CC1]"
                                    )}
                                  >
                                    {granted ? (
                                      <CheckCircle2 className="h-4 w-4" />
                                    ) : (
                                      <span className="text-xs leading-none">—</span>
                                    )}
                                  </button>
                                ) : granted ? (
                                  <span
                                    title={r.slug === "SUPER_ADMIN" ? "Locked to prevent lockout" : undefined}
                                    className="inline-flex items-center justify-center"
                                  >
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 inline-block" />
                                  </span>
                                ) : (
                                  <span className="text-[#CBD5E1]">—</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======================= AUDIT LOGS ======================= */}
          {section === "audit" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                <select
                  value={auditActionFilter}
                  onChange={(e) => setAuditActionFilter(e.target.value)}
                  aria-label="Filter audit logs by action"
                  className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs"
                >
                  <option value="">All Actions ({data.auditLogs.length})</option>
                  {auditActions.map((act) => (
                    <option key={act} value={act}>{act}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={auditDateFrom}
                  onChange={(e) => setAuditDateFrom(e.target.value)}
                  aria-label="Audit start date"
                  className="h-9 rounded-lg border border-[#E2E8F0] px-3 text-xs"
                />
                <input
                  type="date"
                  value={auditDateTo}
                  onChange={(e) => setAuditDateTo(e.target.value)}
                  aria-label="Audit end date"
                  className="h-9 rounded-lg border border-[#E2E8F0] px-3 text-xs"
                />
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-xs">
                    <thead className="bg-[#F5F7FB] border-b border-[#E2E8F0] uppercase text-[11px] text-[#64748B]">
                      <tr>
                        <th className="py-3 px-4">Timestamp</th>
                        <th className="py-3 px-4">Action</th>
                        <th className="py-3 px-4">Entity</th>
                        <th className="py-3 px-4">Actor</th>
                        <th className="py-3 px-4">IP Address</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {pagedAudit.map((log) => (
                        <tr key={log.id} className="hover:bg-[#F5F7FB]/70">
                          <td className="py-2.5 px-4 text-[#64748B] whitespace-nowrap tabular-nums">
                            {formatDateTime(log.createdAt)}
                          </td>
                          <td className="py-2.5 px-4 font-mono font-semibold text-[#17365A]">
                            {log.action}
                          </td>
                          <td className="py-2.5 px-4 text-[#475569]">
                            {log.entityType} {log.entityId ? `· ${log.entityId.slice(0, 8)}` : ""}
                          </td>
                          <td className="py-2.5 px-4 text-[#64748B]">{log.actorEmail ?? "System / Guest"}</td>
                          <td className="py-2.5 px-4 font-mono text-[11px] text-[#64748B]">{log.ipAddress ?? "—"}</td>
                        </tr>
                      ))}
                      {pagedAudit.length === 0 && (
                        <tr><td colSpan={5} className="py-10 text-center text-[#64748B]">No audit entries match your filters.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <PaginationBar page={auditPage} totalItems={filteredAudit.length} onChange={setAuditPage} />
              </div>
            </div>
          )}

          {/* ======================= SECURITY MANAGEMENT ======================= */}
          {section === "security" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {[
                  { title: "Password Hashing", value: "bcrypt (12 rounds)", status: "ACTIVE" },
                  { title: "Session Cookies", value: `HS256 JWT · HttpOnly · ${data.systemStatus.sessionTtlHours}h TTL`, status: "ACTIVE" },
                  { title: "Rate Limiting Backend", value: data.systemStatus.redis ? "Upstash Redis (Distributed)" : "In-Memory (Single Node)", status: data.systemStatus.redis ? "ACTIVE" : "WARN" },
                ].map((c) => (
                  <div key={c.title} className="rounded-xl border border-[#E2E8F0] bg-white p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#172B45]">{c.title}</span>
                      <Badge variant={c.status === "ACTIVE" ? "green" : "amber"}>
                        {c.status === "ACTIVE" ? "ENFORCED" : "FALLBACK"}
                      </Badge>
                    </div>
                    <p className="mt-2 text-[#64748B]">{c.value}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="border-b border-[#E2E8F0] px-5 py-3.5">
                  <h2 className="text-sm font-semibold text-[#172B45]">Recent Security &amp; Privileged Events ({data.securityEvents.length})</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-xs">
                    <thead className="bg-[#F5F7FB] border-b border-[#E2E8F0] uppercase text-[11px] text-[#64748B]">
                      <tr>
                        <th className="py-3 px-4">Timestamp</th>
                        <th className="py-3 px-4">Event</th>
                        <th className="py-3 px-4">Actor</th>
                        <th className="py-3 px-4">IP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {data.securityEvents.slice(0, 25).map((ev) => (
                        <tr key={ev.id}>
                          <td className="py-2.5 px-4 text-[#64748B] whitespace-nowrap">{formatDateTime(ev.createdAt)}</td>
                          <td className="py-2.5 px-4 font-mono font-semibold text-[#17365A]">{ev.action}</td>
                          <td className="py-2.5 px-4 text-[#475569]">{ev.actorEmail ?? "System / Guest"}</td>
                          <td className="py-2.5 px-4 font-mono text-[11px] text-[#64748B]">{ev.ipAddress ?? "—"}</td>
                        </tr>
                      ))}
                      {data.securityEvents.length === 0 && (
                        <tr><td colSpan={4} className="py-8 text-center text-[#64748B]">No security events logged yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ======================= NOTIFICATIONS ======================= */}
          {section === "notifications" && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
              {notifications.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#64748B]">
                  No notifications stored for your account yet.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "flex flex-wrap items-start justify-between gap-3 p-4 text-xs",
                      n.isRead ? "bg-white" : "bg-[#F0F8FF]"
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#172B45]">{n.title}</span>
                        <Badge variant="slate">{n.category}</Badge>
                        {!n.isRead && <Badge variant="blue">UNREAD</Badge>}
                      </div>
                      <p className="mt-1 text-[#475569] leading-relaxed">{n.message}</p>
                      <p className="mt-1 text-[11px] text-[#64748B]">{formatDateTime(n.createdAt)}</p>
                    </div>
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#087CC1] hover:bg-[#F5F7FB]"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* ======================= SYSTEM SETTINGS ======================= */}
          {section === "settings" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              {[
                {
                  title: "General & Branding",
                  rows: [
                    ["Site Name", data.systemStatus.siteName],
                    ["Public App URL", data.systemStatus.appUrl],
                    ["Runtime Environment", data.systemStatus.environment],
                    ["Default Trial Window", `${data.systemStatus.trialDurationDays} days`],
                  ],
                },
                {
                  title: "Security & Authentication Policy",
                  rows: [
                    ["JWT Signing Secret", data.systemStatus.authSecret ? "Configured (32+ bytes)" : "Missing / Too Short"],
                    ["Session TTL", `${data.systemStatus.sessionTtlHours} hours`],
                    ["Password Hashing", "bcryptjs (12 rounds)"],
                    ["Tenant Isolation", "Enforced per organisation"],
                  ],
                },
                {
                  title: "Email & Notifications",
                  rows: [
                    ["Resend Delivery", data.systemStatus.email ? "Configured" : "Not configured"],
                    ["In-App Notifications", "Enabled"],
                  ],
                },
                {
                  title: "Storage & Payments",
                  rows: [
                    ["S3 / Cloudflare R2", data.systemStatus.storage ? "Configured" : "Not configured"],
                    ["Stripe Checkout", data.systemStatus.stripe ? "Configured" : "Not configured"],
                    ["Upstash Redis", data.systemStatus.redis ? "Configured" : "In-memory mode"],
                  ],
                },
              ].map((card) => (
                <div key={card.title} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                  <h3 className="text-sm font-semibold text-[#172B45] mb-3">{card.title}</h3>
                  <dl className="divide-y divide-[#E2E8F0]">
                    {card.rows.map(([k, v]) => (
                      <div key={k} className="py-2.5 flex items-center justify-between gap-4">
                        <dt className="text-[#64748B]">{k}</dt>
                        <dd className="font-medium text-[#172B45] text-right">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}

          {/* ======================= INTEGRATIONS ======================= */}
          {section === "integrations" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {[
                { name: "PostgreSQL Database", ok: data.systemStatus.database, desc: "Primary database connection.", env: "DATABASE_URL" },
                { name: "JWT Auth Secret", ok: data.systemStatus.authSecret, desc: "HS256 session cookie signing key (32+ bytes).", env: "AUTH_SECRET" },
                { name: "Resend Email", ok: data.systemStatus.email, desc: "Transactional welcome, verification & reset emails.", env: "RESEND_API_KEY" },
                { name: "Stripe Billing", ok: data.systemStatus.stripe, desc: "Live/test checkout & signed webhooks.", env: "STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET" },
                { name: "S3 / R2 Object Storage", ok: data.systemStatus.storage, desc: "Document, logo, and resume storage.", env: "S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY" },
                { name: "Upstash Redis", ok: data.systemStatus.redis, desc: "Distributed multi-instance rate limiting.", env: "UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN" },
              ].map((item) => (
                <div key={item.name} className="rounded-xl border border-[#E2E8F0] bg-white p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#172B45]">{item.name}</h3>
                      <Badge variant={item.ok ? "green" : "amber"}>
                        {item.ok ? "CONFIGURED" : "UNSET"}
                      </Badge>
                    </div>
                    <p className="mt-2 text-[#64748B] leading-relaxed">{item.desc}</p>
                  </div>
                  <p className="font-mono text-[10px] text-[#64748B] border-t border-[#E2E8F0] pt-2.5">
                    Env: {item.env}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* ======================= SYSTEM HEALTH ======================= */}
          {section === "health" && (
            <div className="space-y-4">
              {!healthResult ? (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
                  Click <strong>Run Live Probe</strong> to check <code className="font-mono">/api/health</code> and <code className="font-mono">/api/ready</code>.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-[#172B45] flex items-center gap-2">
                        <Server className="h-4 w-4 text-[#087CC1]" /> GET /api/health
                      </h3>
                      <Badge variant={healthResult.healthStatus === 200 ? "green" : "red"}>
                        HTTP {healthResult.healthStatus} · {healthResult.healthLatencyMs}ms
                      </Badge>
                    </div>
                    <pre className="rounded-lg bg-[#F5F7FB] border border-[#E2E8F0] p-3 font-mono text-[11px] overflow-x-auto text-[#172B45]">
                      {JSON.stringify(healthResult.healthJson, null, 2)}
                    </pre>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-[#172B45] flex items-center gap-2">
                        <HeartPulse className="h-4 w-4 text-[#087CC1]" /> GET /api/ready
                      </h3>
                      <Badge variant={healthResult.readyStatus === 200 ? "green" : "amber"}>
                        HTTP {healthResult.readyStatus}
                      </Badge>
                    </div>
                    <pre className="rounded-lg bg-[#F5F7FB] border border-[#E2E8F0] p-3 font-mono text-[11px] overflow-x-auto text-[#172B45]">
                      {JSON.stringify(healthResult.readyJson, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Organization Create/Edit Modal */}
      <Modal
        open={orgModalOpen}
        title={editingOrg ? "Edit Organization" : "Create Organization"}
        onClose={() => setOrgModalOpen(false)}
      >
        <form onSubmit={saveOrganization} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#475569]">Organization Name *</label>
            <input required value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} className="h-10 w-full rounded-lg border border-[#E2E8F0] px-3 focus:border-[#087CC1] focus:outline-none" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#475569]">Industry</label>
              <input value={orgForm.industry} onChange={(e) => setOrgForm({ ...orgForm, industry: e.target.value })} className="h-10 w-full rounded-lg border border-[#E2E8F0] px-3" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#475569]">Company Size</label>
              <input value={orgForm.size} onChange={(e) => setOrgForm({ ...orgForm, size: e.target.value })} className="h-10 w-full rounded-lg border border-[#E2E8F0] px-3" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#475569]">Website</label>
              <input value={orgForm.website} onChange={(e) => setOrgForm({ ...orgForm, website: e.target.value })} className="h-10 w-full rounded-lg border border-[#E2E8F0] px-3" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#475569]">Status</label>
              <select value={orgForm.status} onChange={(e) => setOrgForm({ ...orgForm, status: e.target.value })} className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3">
                <option value="ACTIVE">ACTIVE</option>
                <option value="TRIAL">TRIAL</option>
                <option value="SUSPENDED">SUSPENDED</option>
                <option value="CHURNED">CHURNED</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOrgModalOpen(false)} className="h-9 rounded-lg border border-[#E2E8F0] px-4 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={orgSaving} className="h-9 rounded-lg bg-[#087CC1] px-4 text-xs font-semibold text-white hover:bg-[#0669A4] disabled:opacity-60">
              {orgSaving ? "Saving..." : editingOrg ? "Save Changes" : "Create Organization"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Organization Profile Modal */}
      <Modal
        open={Boolean(viewingOrg)}
        title={viewingOrg?.name ?? "Organization Profile"}
        onClose={() => setViewingOrg(null)}
      >
        {viewingOrg && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[#64748B]">{viewingOrg.slug}</span>
              <Badge variant={statusBadgeVariant(viewingOrg.status)}>{viewingOrg.status}</Badge>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-[#F5F7FB] p-3">
                <p className="text-lg font-bold text-[#172B45]">{viewingOrg.membersCount}</p>
                <p className="text-[#64748B]">Members</p>
              </div>
              <div className="rounded-lg bg-[#F5F7FB] p-3">
                <p className="text-lg font-bold text-[#172B45]">{viewingOrg.employeesCount}</p>
                <p className="text-[#64748B]">Employees</p>
              </div>
              <div className="rounded-lg bg-[#F5F7FB] p-3">
                <p className="text-lg font-bold text-[#172B45]">{viewingOrg.ticketsCount}</p>
                <p className="text-[#64748B]">Tickets</p>
              </div>
            </div>
            <dl className="divide-y divide-[#E2E8F0]">
              <div className="py-2 flex justify-between"><dt className="text-[#64748B]">Industry</dt><dd className="font-medium text-[#172B45]">{viewingOrg.industry ?? "—"}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-[#64748B]">Size</dt><dd className="font-medium text-[#172B45]">{viewingOrg.size ?? "—"}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-[#64748B]">Active Plan</dt><dd className="font-medium text-[#172B45]">{viewingOrg.activePlanName ?? "Unassigned"}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-[#64748B]">Website</dt><dd className="font-medium text-[#172B45]">{viewingOrg.website ?? "—"}</dd></div>
              <div className="py-2 flex justify-between"><dt className="text-[#64748B]">Created</dt><dd className="font-medium text-[#172B45]">{formatDate(viewingOrg.createdAt)}</dd></div>
            </dl>
            <div>
              <p className="font-semibold text-[#172B45] mb-1.5">Tenant Administrators</p>
              {viewingOrg.admins.length === 0 ? (
                <p className="text-[#64748B]">No tenant administrators assigned yet.</p>
              ) : (
                <ul className="space-y-1">
                  {viewingOrg.admins.map((a) => (
                    <li key={a.email} className="text-[#475569]">
                      <strong className="text-[#172B45]">{a.name}</strong> — {a.email}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Edit User Modal */}
      <Modal
        open={Boolean(editingUser)}
        title={`Edit User — ${editingUser?.email ?? ""}`}
        onClose={() => setEditingUser(null)}
      >
        <form onSubmit={saveUserProfile} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#475569]">Full Name *</label>
            <input required value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} className="h-10 w-full rounded-lg border border-[#E2E8F0] px-3" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#475569]">Job Title</label>
            <input value={userForm.jobTitle} onChange={(e) => setUserForm({ ...userForm, jobTitle: e.target.value })} className="h-10 w-full rounded-lg border border-[#E2E8F0] px-3" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#475569]">Phone</label>
            <input value={userForm.phone} onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })} className="h-10 w-full rounded-lg border border-[#E2E8F0] px-3" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditingUser(null)} className="h-9 rounded-lg border border-[#E2E8F0] px-4 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={userSaving} className="h-9 rounded-lg bg-[#087CC1] px-4 text-xs font-semibold text-white hover:bg-[#0669A4] disabled:opacity-60">
              {userSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Dialog */}
      <AdminConfirmDialog
        open={Boolean(confirmState?.open)}
        title={confirmState?.title ?? "Confirm Action"}
        message={confirmState?.message ?? ""}
        confirmLabel={confirmState?.confirmLabel ?? "Confirm"}
        destructive={confirmState?.destructive ?? true}
        busy={busyId !== null}
        onCancel={() => setConfirmState(null)}
        onConfirm={async () => {
          if (!confirmState) return;
          const act = confirmState.action;
          setConfirmState(null);
          await act();
        }}
      />
    </div>
  );
}
