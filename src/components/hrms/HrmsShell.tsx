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
} from "lucide-react";
import { LogoutButton } from "@/components/dashboard/LogoutButton";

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

export function HrmsShell({
  userName,
  userEmail,
  roleName,
  roleSlug,
  orgName,
  initialUnread,
  children,
}: {
  userName: string;
  userEmail: string;
  roleName: string;
  roleSlug: string;
  orgName: string;
  initialUnread: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [unread, setUnread] = React.useState(initialUnread);
  const [notifs, setNotifs] = React.useState<HrmsNotificationItem[]>([]);

  const isAdmin = roleSlug === "SUPER_ADMIN" || roleSlug === "ADMIN";
  const canManageHr = isAdmin || roleSlug === "HR_MANAGER";

  React.useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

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
    <div className="flex h-full flex-col bg-[#0B2239] text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/hrms" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white p-1 shadow-sm">
            <Image
              src="/images/global-hr-logo.png"
              alt="Global HR"
              width={40}
              height={40}
              className="h-full w-auto object-contain"
            />
          </span>
          <div className="leading-tight">
            <span className="block font-heading text-sm font-bold text-white">
              Global HR
            </span>
            <span className="block text-[10px] font-medium text-sky-300">
              Enterprise HRMS
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded p-1 text-slate-300 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-white/10 px-5 py-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
          Tenant Workspace
        </p>
        <p className="mt-0.5 truncate text-sm font-bold text-white">{orgName}</p>
      </div>

      <nav aria-label="HRMS Navigation" className="flex-1 min-h-0 overflow-y-auto sidebar-scroll px-3 py-4 space-y-1">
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
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                active
                  ? "bg-brand-blue text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2.5">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          Public Website
        </Link>
        <div className="rounded-lg bg-white/5 px-3 py-2.5">
          <p className="truncate text-xs font-bold text-white">{userName}</p>
          <p className="truncate text-[11px] text-slate-400">{userEmail}</p>
          <span className="mt-1.5 inline-block rounded-full bg-brand-blue/25 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
            {roleName}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F6F9]">
      {/* Desktop Fixed Full-Height Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40 w-64 h-dvh">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open HRMS menu"
              className="rounded-lg p-2 text-brand-charcoal hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-brand-charcoal">
                {orgName}
              </p>
              <p className="hidden sm:block text-[11px] text-slate-500">
                Multi-Tenant HRMS Workspace · {roleName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={loadNotifications}
                aria-label="Open notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-brand-dark transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-orange-accent px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-elevated z-40">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <span className="text-xs font-bold text-brand-charcoal">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-blue hover:text-brand-dark"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifs.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-slate-500">
                        You&apos;re all caught up.
                      </p>
                    ) : (
                      notifs.map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-xs ${
                            n.isRead ? "bg-white" : "bg-brand-blue-light/40"
                          }`}
                        >
                          <p className="font-bold text-brand-charcoal">{n.title}</p>
                          <p className="mt-0.5 text-slate-600 leading-relaxed">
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
              className="hidden sm:inline-flex h-9 items-center rounded-full border border-slate-200 px-3.5 text-xs font-semibold text-brand-charcoal hover:bg-slate-50"
            >
              Account
            </Link>
            <LogoutButton />
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
