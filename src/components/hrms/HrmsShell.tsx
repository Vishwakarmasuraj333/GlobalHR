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
} from "lucide-react";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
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
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [unread, setUnread] = React.useState(initialUnread);
  const [notifs, setNotifs] = React.useState<HrmsNotificationItem[]>([]);
  const [switchingOrg, setSwitchingOrg] = React.useState(false);
  const [darkMode, setDarkMode] = React.useState(false);

  const isAdmin = roleSlug === "SUPER_ADMIN" || roleSlug === "ADMIN";
  const canManageHr = isAdmin || roleSlug === "HR_MANAGER";

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem("globalhr-admin-theme");
      if (saved === "dark") setDarkMode(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("globalhr-admin-theme", next ? "dark" : "light");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  React.useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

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
    const res = await fetch("/api/hrms/notifications");
    if (res.ok) {
      const data = await res.json();
      setNotifs(data.notifications ?? []);
      setUnread((data.notifications ?? []).filter((n: HrmsNotificationItem) => !n.isRead).length);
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

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#10243D] text-slate-200 select-none">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#17365A] px-4">
        <Link href="/hrms" className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-sm">
            <Image
              src="/images/global-hr-logo.png"
              alt="Global HR"
              width={40}
              height={40}
              className="h-full w-auto object-contain"
            />
          </span>
          <div className="leading-tight min-w-0">
            <span className="block text-sm font-bold text-white truncate">Global HR</span>
            <span className="block text-[10px] font-medium uppercase tracking-wider text-[#21A5E5] truncate">
              Enterprise HRMS
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-slate-300 hover:bg-[#17365A] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Tenant Workspace / Admin Switcher */}
      <div className="shrink-0 border-b border-[#17365A] px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#21A5E5]">
          Tenant Workspace
        </p>
        {isAdmin && availableOrgs.length > 0 ? (
          <select
            aria-label="Switch active tenant workspace"
            value={activeOrgId ?? ""}
            disabled={switchingOrg}
            onChange={(e) => handleSwitchOrg(e.target.value)}
            className="mt-1.5 h-8 w-full rounded-lg border border-[#24476E] bg-[#0D1E33] px-2.5 text-xs font-semibold text-white focus:border-[#21A5E5] focus:outline-none disabled:opacity-60"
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
              className={cn(
                "relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150",
                active
                  ? "bg-[#087CC1] text-white shadow-sm"
                  : "text-slate-300 hover:bg-[#17365A] hover:text-white"
              )}
            >
              {active && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#21A5E5]" />
              )}
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Pinned Footer */}
      <div className="shrink-0 border-t border-[#17365A] bg-[#0D1E33] p-3 space-y-2">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-[#17365A] hover:text-white transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          Public Website
        </Link>
        <div className="rounded-lg bg-white/5 px-3 py-2">
          <p className="truncate text-xs font-bold text-white">{userName}</p>
          <p className="truncate text-[11px] text-slate-400">{userEmail}</p>
          <span className="mt-1 inline-block rounded-full bg-[#087CC1]/30 px-2 py-0.5 text-[10px] font-semibold text-[#7DD3FC]">
            {roleName}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "min-h-screen bg-[#F3F6F9] transition-colors duration-200",
        darkMode && "admin-dark"
      )}
    >
      {/* Desktop Fixed Full-Height Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40 w-64 h-dvh border-r border-[#17365A]">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#10243D]/60 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 h-dvh w-72 max-w-[85vw] shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open HRMS menu"
              className="rounded-lg border border-[#E2E8F0] p-2 text-[#172B45] hover:bg-[#F5F7FB] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#172B45]">{orgName}</p>
              <p className="hidden sm:block text-[11px] text-[#64748B]">
                Multi-Tenant HRMS Workspace · {roleName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#087CC1]/50 hover:bg-[#F5F7FB] hover:text-[#172B45] transition-colors"
            >
              {darkMode ? (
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
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F5F7FB] hover:text-[#172B45] transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#087CC1] px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xl z-40">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
                    <span className="text-xs font-bold text-[#172B45]">Notifications</span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#087CC1] hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0]">
                    {notifs.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[#64748B]">
                        You&apos;re all caught up.
                      </p>
                    ) : (
                      notifs.map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            "px-4 py-3 text-xs",
                            n.isRead ? "bg-white" : "bg-[#F0F8FF]"
                          )}
                        >
                          <p className="font-bold text-[#172B45]">{n.title}</p>
                          <p className="mt-0.5 text-[#64748B] leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/dashboard"
              className="hidden sm:inline-flex h-9 items-center rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#172B45] hover:bg-[#F5F7FB]"
            >
              Account
            </Link>
            <LogoutButton />
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
