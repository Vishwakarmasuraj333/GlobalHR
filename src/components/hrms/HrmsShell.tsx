"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarDays,
  Wallet,
  Briefcase,
  Award,
  LifeBuoy,
  BarChart3,
  ShieldCheck,
  Handshake,
  Bell,
  Menu,
  X,
  CheckCheck,
  Home,
  Building2,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
} from "lucide-react";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  hrOnly?: boolean;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/hrms", icon: LayoutDashboard },
  { label: "Employees", href: "/hrms/employees", icon: Users },
  { label: "Departments", href: "/hrms/departments", icon: Building2 },
  { label: "Attendance", href: "/hrms/attendance", icon: Clock },
  { label: "Leave & Holidays", href: "/hrms/leave", icon: CalendarDays },
  { label: "Payroll", href: "/hrms/payroll", icon: Wallet, hrOnly: true },
  { label: "Recruitment", href: "/hrms/recruitment", icon: Briefcase },
  { label: "Performance", href: "/hrms/performance", icon: Award },
  { label: "Support Tickets", href: "/hrms/support", icon: LifeBuoy },
  { label: "Reports & CSV", href: "/hrms/reports", icon: BarChart3 },
  { label: "Partner Portal", href: "/partner", icon: Handshake },
  { label: "Admin Console", href: "/admin", icon: ShieldCheck, adminOnly: true },
];

export interface HrmsNotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AvailableOrgItem {
  id: string;
  name: string;
  employeesCount: number;
}

export function HrmsShell({
  userName,
  userEmail,
  roleName,
  roleSlug,
  orgName,
  activeOrgId,
  availableOrgs = [],
  initialUnread,
  children,
}: {
  userName: string;
  userEmail: string;
  roleName: string;
  roleSlug: string;
  orgName: string;
  activeOrgId?: string;
  availableOrgs?: AvailableOrgItem[];
  initialUnread: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [unread, setUnread] = React.useState(initialUnread);
  const [notifs, setNotifs] = React.useState<HrmsNotificationItem[]>([]);
  const [notifLoading, setNotifLoading] = React.useState(false);
  const [notifError, setNotifError] = React.useState<string | null>(null);
  const [switchingOrg, setSwitchingOrg] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  const isAdmin = roleSlug === "SUPER_ADMIN" || roleSlug === "ADMIN";
  const canManageHr = isAdmin || roleSlug === "HR_MANAGER";

  React.useEffect(() => {
    setMounted(true);
    try {
      if (window.localStorage.getItem("globalhr-hrms-collapsed") === "true") {
        setSidebarCollapsed(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("globalhr-hrms-collapsed", String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  React.useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!sidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [sidebarOpen]);

  React.useEffect(() => {
    if (!sidebarOpen && !notifOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen, notifOpen]);

  const handleSwitchOrg = async (nextOrgId: string) => {
    if (!nextOrgId || nextOrgId === activeOrgId) return;
    setSwitchingOrg(true);
    const res = await fetch("/api/hrms/switch-tenant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: nextOrgId }),
    });
    if (res.ok) {
      window.location.reload();
    } else {
      setSwitchingOrg(false);
    }
  };

  const loadNotifications = async () => {
    const nextOpen = !notifOpen;
    setNotifOpen(nextOpen);
    if (!nextOpen) return;
    setNotifLoading(true);
    setNotifError(null);
    try {
      const res = await fetch("/api/hrms/notifications");
      if (!res.ok) {
        setNotifError("Unable to load notifications.");
        return;
      }
      const data = await res.json();
      setNotifs(data.notifications ?? []);
      setUnread(
        (data.notifications ?? []).filter((n: HrmsNotificationItem) => !n.isRead).length
      );
    } catch {
      setNotifError("Network error loading notifications.");
    } finally {
      setNotifLoading(false);
    }
  };

  const markAllRead = async () => {
    const res = await fetch("/api/hrms/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      setNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnread(0);
    }
  };

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.adminOnly && !isAdmin) return false;
    if (item.hrOnly && !canManageHr) return false;
    return true;
  });

  const activeNavItem =
    visibleItems.find((item) =>
      item.href === "/hrms" ? pathname === "/hrms" : pathname.startsWith(item.href)
    ) ?? visibleItems[0];

  const activeDark = mounted ? isDark : false;

  const renderSidebar = (isMobile: boolean) => {
    const compact = !isMobile && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col bg-[#111C2E] text-slate-200 select-none">
        {/* Brand */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-[#1E2E47] px-4",
            compact ? "justify-center px-2" : "justify-between"
          )}
        >
          <Link
            href="/hrms"
            className="flex items-center gap-2.5 min-w-0"
            title="Global HR Enterprise HRMS"
          >
            <span className="brand-logo-plate flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-sm">
              <Image
                src="/images/global-hr-logo.png"
                alt="Global HR"
                width={40}
                height={40}
                className="h-full w-auto object-contain"
              />
            </span>
            {!compact && (
              <div className="leading-tight min-w-0">
                <span className="block text-sm font-bold text-white truncate">
                  Global HR
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8] truncate">
                  Enterprise HRMS
                </span>
              </div>
            )}
          </Link>
          {isMobile && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-[#1E293B] hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Tenant Workspace / Admin Switcher */}
        {!compact && (
          <div className="shrink-0 border-b border-[#1E2E47] px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8]">
              Tenant Workspace
            </p>
            {isAdmin && availableOrgs.length > 0 ? (
              <select
                aria-label="Switch active tenant workspace"
                value={activeOrgId ?? ""}
                disabled={switchingOrg}
                onChange={(e) => handleSwitchOrg(e.target.value)}
                className="mt-1.5 h-8 w-full rounded-lg border border-[#334155] bg-[#0B1220] px-2.5 text-xs font-semibold text-white focus:border-[#38BDF8] focus:outline-none disabled:opacity-60"
              >
                {availableOrgs.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name} ({org.employeesCount} emp)
                  </option>
                ))}
              </select>
            ) : (
              <p className="mt-0.5 truncate text-sm font-bold text-white">{orgName}</p>
            )}
          </div>
        )}

        {/* Scrollable Middle Navigation */}
        <nav
          aria-label="HRMS Navigation"
          className="flex-1 min-h-0 overflow-y-auto sidebar-scroll px-2.5 py-3 space-y-0.5"
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/hrms"
                ? pathname === "/hrms"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={compact ? item.label : undefined}
                className={cn(
                  "relative flex items-center rounded-lg py-2 text-[13px] font-medium transition-colors duration-150",
                  compact ? "justify-center px-2" : "gap-2.5 px-2.5",
                  active
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "text-[#A7B4C8] hover:bg-[#1E293B] hover:text-white"
                )}
              >
                {active && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#38BDF8]" />
                )}
                <Icon className="h-4 w-4 shrink-0" />
                {!compact && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Pinned Footer */}
        <div className="shrink-0 border-t border-[#1E2E47] bg-[#0B1220]/70 p-3 space-y-2">
          <Link
            href="/"
            title={compact ? "Public Website" : undefined}
            className={cn(
              "flex items-center rounded-lg py-1.5 text-xs font-medium text-[#A7B4C8] hover:bg-[#1E293B] hover:text-white transition-colors",
              compact ? "justify-center px-2" : "gap-2 px-2.5"
            )}
          >
            <Home className="h-3.5 w-3.5 shrink-0" />
            {!compact && <span>Public Website</span>}
          </Link>
          {!compact && (
            <div className="rounded-lg bg-white/5 px-3 py-2">
              <p className="truncate text-xs font-bold text-white">{userName}</p>
              <p className="truncate text-[11px] text-[#A7B4C8]">{userEmail}</p>
              <span className="mt-1 inline-block rounded-full bg-[#2563EB]/30 px-2 py-0.5 text-[10px] font-semibold text-[#7DD3FC]">
                {roleName}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={cn(
        "min-h-screen bg-[#F5F7FB] transition-colors duration-200",
        activeDark && "admin-dark"
      )}
    >
      {/* Desktop Fixed Full-Height Sidebar */}
      <aside
        className={cn(
          "hidden lg:block fixed inset-y-0 left-0 z-40 h-dvh border-r border-[#1E2E47] transition-[width] duration-200",
          sidebarCollapsed ? "w-[72px]" : "w-64"
        )}
      >
        {renderSidebar(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-[#0B1220]/65 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="animate-drawer-in-left fixed inset-y-0 left-0 z-50 h-dvh w-72 max-w-[85vw] shadow-2xl">
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div
        className={cn(
          "flex min-w-0 min-h-screen flex-col transition-[padding] duration-200",
          sidebarCollapsed ? "lg:pl-[72px]" : "lg:pl-64"
        )}
      >
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open HRMS menu"
              className="rounded-lg border border-[#E2E8F0] p-2 text-[#172033] hover:bg-[#F5F7FB] lg:hidden transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={toggleCollapse}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:bg-[#F5F7FB] hover:text-[#172033] transition-colors"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                <Link href="/hrms" className="hover:text-[#2563EB] truncate">
                  HRMS
                </Link>
                {activeNavItem && activeNavItem.href !== "/hrms" && (
                  <>
                    <ChevronRight className="h-3 w-3 shrink-0 opacity-60" />
                    <span className="truncate font-semibold text-[#172033]">
                      {activeNavItem.label}
                    </span>
                  </>
                )}
              </div>
              <p className="truncate text-sm font-bold text-[#172033]">{orgName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={activeDark ? "Switch to light mode" : "Switch to dark mode"}
              title={activeDark ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#2563EB]/40 hover:bg-[#F5F7FB] hover:text-[#172033] transition-colors"
            >
              {activeDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={loadNotifications}
                aria-label="Open notifications"
                aria-expanded={notifOpen}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F5F7FB] hover:text-[#172033] transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="animate-dropdown-in absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xl z-40">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
                    <span className="text-xs font-bold text-[#172033]">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      disabled={notifs.length === 0 || unread === 0}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline disabled:opacity-40"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0]">
                    {notifLoading ? (
                      <p className="px-4 py-6 text-center text-xs text-[#64748B]">
                        Loading notifications...
                      </p>
                    ) : notifError ? (
                      <p className="px-4 py-6 text-center text-xs text-red-600">
                        {notifError}
                      </p>
                    ) : notifs.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[#64748B]">
                        You&apos;re all caught up.
                      </p>
                    ) : (
                      notifs.map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            "px-4 py-3 text-xs transition-colors",
                            n.isRead ? "bg-white" : "bg-[#F0F8FF]"
                          )}
                        >
                          <p className="font-bold text-[#172033]">{n.title}</p>
                          <p className="mt-0.5 text-[#64748B] leading-relaxed">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/dashboard"
              className="hidden sm:inline-flex h-9 items-center rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#172033] hover:bg-[#F5F7FB] transition-colors"
            >
              Account
            </Link>
            <LogoutButton />
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
