import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Building2,
  CalendarClock,
  ShieldCheck,
  UserCheck,
  Handshake,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/Badge";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { formatDate, formatPriceCents, getDaysRemaining } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?next=/dashboard");
  }

  const sp = await searchParams;

  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    include: {
      role: true,
      memberships: {
        include: {
          organization: {
            include: {
              trials: { orderBy: { createdAt: "desc" }, take: 1 },
              subscriptions: {
                include: { plan: true },
                orderBy: { createdAt: "desc" },
                take: 1,
              },
            },
          },
        },
        orderBy: { isPrimary: "desc" },
      },
      vendorProfile: true,
      supportProfile: true,
      partnerProfile: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  const primaryOrg = user.memberships[0]?.organization ?? null;
  const activeTrial = primaryOrg?.trials[0] ?? null;
  const activeSub = primaryOrg?.subscriptions[0] ?? null;

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col transition-colors duration-200 dark:bg-[#0B1220]">
      {/* Top Workspace Bar */}
      <header
        data-workspace="dashboard"
        className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md shadow-sm dark:border-[#334155] dark:bg-[#111C2E]/95"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link
              href="/"
              aria-label="Global HR Home"
              className="shrink-0 rounded-md dark:bg-white dark:px-2 dark:py-1"
            >
              <Image
                src="/images/global-hr-logo.png"
                alt="Global HR"
                width={120}
                height={48}
                className="h-9 sm:h-10 w-auto object-contain dark:h-7"
              />
            </Link>
            <span className="hidden sm:inline-block h-5 w-px bg-slate-200 dark:bg-[#334155]" />
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-600 dark:text-[#A7B4C8]">
              Account Workspace
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ThemeToggle />
            <Link
              href="/hrms"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#2563EB] px-3.5 sm:px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
            >
              <span className="hidden sm:inline">Enterprise</span> HRMS
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {isAdminRole(user.role.slug) && (
              <Link
                href="/admin"
                className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0B1F3A] px-4 text-xs font-semibold text-white hover:bg-[#102B4E] transition-colors dark:border dark:border-[#334155] dark:bg-[#172338] dark:hover:bg-[#1E293B]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Console
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-8 sm:py-10 space-y-6"
      >
        {sp.error === "forbidden" && (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              You do not have administrator permissions to access the Admin Console.
            </span>
          </div>
        )}

        {/* Welcome Header */}
        <div className="rounded-2xl bg-gradient-to-r from-[#0B1F3A] via-[#102B4E] to-[#2563EB] p-6 sm:p-8 text-white shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              {user.role.name}
            </p>
            <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold">
              Welcome back, {user.name}
            </h1>
            <p className="mt-1 text-sm text-white/90">
              {user.email}
              {primaryOrg ? ` · ${primaryOrg.name}` : ""}
            </p>
          </div>
          <Badge variant="amber" className="bg-white/15 text-white border-white/25 self-start sm:self-center">
            {user.status.replaceAll("_", " ")}
          </Badge>
        </div>

        {/* Mobile Admin Quick Link */}
        {isAdminRole(user.role.slug) && (
          <Link
            href="/admin"
            className="flex md:hidden items-center justify-between rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0B1F3A] shadow-sm dark:border-[#334155] dark:bg-[#172338] dark:text-[#38BDF8]"
          >
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Open Admin Console
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="card-elevate rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card dark:border-[#334155] dark:bg-[#172338]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#64748B] dark:text-[#A7B4C8]">
              <Building2 className="h-4 w-4 text-[#2563EB] dark:text-[#38BDF8]" />
              Organization
            </div>
            <p className="mt-3 font-heading text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
              {primaryOrg?.name ?? "No organization assigned"}
            </p>
            <p className="mt-1 text-xs text-[#64748B] dark:text-[#A7B4C8]">
              Status: {primaryOrg?.status ?? "—"}
              {primaryOrg?.slug ? ` · /${primaryOrg.slug}` : ""}
            </p>
          </div>

          <div className="card-elevate rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card dark:border-[#334155] dark:bg-[#172338]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#64748B] dark:text-[#A7B4C8]">
              <CalendarClock className="h-4 w-4 text-[#0D9488] dark:text-teal-400" />
              Trial Status
            </div>
            {activeTrial ? (
              <>
                <p className="mt-3 font-heading text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
                  {activeTrial.status === "ACTIVE"
                    ? `${getDaysRemaining(activeTrial.expiresAt)} days left`
                    : activeTrial.status}
                </p>
                <p className="mt-1 text-xs text-[#64748B] dark:text-[#A7B4C8]">
                  Expires {formatDate(activeTrial.expiresAt)}
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 font-heading text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
                  No Active Trial
                </p>
                <p className="mt-1 text-xs text-[#64748B] dark:text-[#A7B4C8]">
                  Standard or ecosystem account
                </p>
              </>
            )}
          </div>

          <div className="card-elevate rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card dark:border-[#334155] dark:bg-[#172338]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#64748B] dark:text-[#A7B4C8]">
              <UserCheck className="h-4 w-4 text-[#0B1F3A] dark:text-[#38BDF8]" />
              Subscription Plan
            </div>
            {activeSub ? (
              <>
                <p className="mt-3 font-heading text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
                  {activeSub.plan.name}
                </p>
                <p className="mt-1 text-xs text-[#64748B] dark:text-[#A7B4C8]">
                  {activeSub.status} ·{" "}
                  {activeSub.plan.isCustomPricing
                    ? "Custom Quote"
                    : formatPriceCents(
                        activeSub.plan.monthlyPriceCents,
                        activeSub.plan.currency
                      )}
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 font-heading text-xl font-bold text-[#172033] dark:text-[#F8FAFC]">
                  No Paid Subscription
                </p>
                <Link
                  href="/pricing-plan"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline dark:text-[#38BDF8]"
                >
                  Explore plans <ArrowRight className="h-3 w-3" />
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Ecosystem profile cards if present */}
        {(user.partnerProfile || user.vendorProfile || user.supportProfile) && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card dark:border-[#334155] dark:bg-[#172338]">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#172033] dark:text-[#F8FAFC] mb-4">
              <Handshake className="h-5 w-5 text-[#2563EB] dark:text-[#38BDF8]" />
              Ecosystem Profile Status
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              {user.partnerProfile && (
                <div className="rounded-xl border border-[#E2E8F0] p-4 dark:border-[#334155] dark:bg-[#1E293B]">
                  <p className="text-xs font-semibold text-[#64748B] dark:text-[#A7B4C8]">Partner Account</p>
                  <p className="font-bold text-[#172033] dark:text-[#F8FAFC] mt-1">
                    {user.partnerProfile.companyName}
                  </p>
                  <p className="text-xs font-mono text-[#2563EB] dark:text-[#38BDF8] mt-0.5">
                    {user.partnerProfile.partnerCode}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge variant="amber">{user.partnerProfile.status}</Badge>
                    <Link href="/partner" className="text-xs font-semibold text-[#2563EB] dark:text-[#38BDF8] hover:underline">
                      Partner Home →
                    </Link>
                  </div>
                </div>
              )}

              {user.vendorProfile && (
                <div className="rounded-xl border border-[#E2E8F0] p-4 dark:border-[#334155] dark:bg-[#1E293B]">
                  <p className="text-xs font-semibold text-[#64748B] dark:text-[#A7B4C8]">Vendor Account</p>
                  <p className="font-bold text-[#172033] dark:text-[#F8FAFC] mt-1">
                    {user.vendorProfile.companyName}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-[#A7B4C8] mt-0.5">
                    Category: {user.vendorProfile.category ?? "General"}
                  </p>
                  <div className="mt-2">
                    <Badge variant="amber">{user.vendorProfile.status}</Badge>
                  </div>
                </div>
              )}

              {user.supportProfile && (
                <div className="rounded-xl border border-[#E2E8F0] p-4 dark:border-[#334155] dark:bg-[#1E293B]">
                  <p className="text-xs font-semibold text-[#64748B] dark:text-[#A7B4C8]">Support Account</p>
                  <p className="font-bold text-[#172033] dark:text-[#F8FAFC] mt-1">
                    {user.supportProfile.specialty ?? "HR Support"}
                  </p>
                  <div className="mt-2">
                    <Badge variant="amber">{user.supportProfile.status}</Badge>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick links */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card flex flex-wrap items-center justify-between gap-4 dark:border-[#334155] dark:bg-[#172338]">
          <div>
            <h2 className="font-heading text-base font-bold text-[#172033] dark:text-[#F8FAFC]">
              Need assistance or want to upgrade?
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#A7B4C8] mt-0.5">
              Review product guides, compare plans, or reach out to our team directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/how-to-use"
              className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-[#172033] hover:bg-slate-50 transition-colors dark:border-[#334155] dark:text-[#E2E8F0] dark:hover:bg-[#1E293B]"
            >
              How to Use
            </Link>
            <Link
              href="/pricing-plan"
              className="rounded-full border border-[#0B1F3A] px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors dark:border-[#38BDF8]/60 dark:text-[#38BDF8] dark:hover:bg-[#1E293B]"
            >
              Pricing Plans
            </Link>
            <Link
              href="/contact"
              className="rounded-full bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
