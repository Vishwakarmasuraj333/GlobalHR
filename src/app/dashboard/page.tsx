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
    <div className="min-h-screen bg-brand-surface flex flex-col">
      {/* Top Workspace Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="Global HR Home">
              <Image
                src="/images/global-hr-logo.png"
                alt="Global HR"
                width={120}
                height={48}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <span className="hidden sm:inline-block h-5 w-px bg-slate-200" />
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-600">
              Account Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/hrms"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-brand-blue-hover"
            >
              Enterprise HRMS
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {isAdminRole(user.role.slug) && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-dark px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark-hover"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Console
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {sp.error === "forbidden" && (
          <div className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              You do not have administrator permissions to access the Admin Console.
            </span>
          </div>
        )}

        {/* Welcome Header */}
        <div className="rounded-xl bg-gradient-to-r from-brand-dark to-brand-blue p-6 sm:p-8 text-white shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-100">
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
          <Badge variant="amber" className="bg-white/20 text-white border-white/30 self-start sm:self-center">
            {user.status.replaceAll("_", " ")}
          </Badge>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-500">
              <Building2 className="h-4 w-4 text-brand-blue" />
              Organization
            </div>
            <p className="mt-3 font-heading text-xl font-bold text-brand-charcoal">
              {primaryOrg?.name ?? "No organization assigned"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Status: {primaryOrg?.status ?? "—"}
              {primaryOrg?.slug ? ` · /${primaryOrg.slug}` : ""}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-500">
              <CalendarClock className="h-4 w-4 text-[#087CC1]" />
              Trial Status
            </div>
            {activeTrial ? (
              <>
                <p className="mt-3 font-heading text-xl font-bold text-brand-charcoal">
                  {activeTrial.status === "ACTIVE"
                    ? `${getDaysRemaining(activeTrial.expiresAt)} days left`
                    : activeTrial.status}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Expires {formatDate(activeTrial.expiresAt)}
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 font-heading text-xl font-bold text-brand-charcoal">
                  No Active Trial
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Standard or ecosystem account
                </p>
              </>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-500">
              <UserCheck className="h-4 w-4 text-brand-dark" />
              Subscription Plan
            </div>
            {activeSub ? (
              <>
                <p className="mt-3 font-heading text-xl font-bold text-brand-charcoal">
                  {activeSub.plan.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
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
                <p className="mt-3 font-heading text-xl font-bold text-brand-charcoal">
                  No Paid Subscription
                </p>
                <Link
                  href="/pricing-plan"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline"
                >
                  Explore plans <ArrowRight className="h-3 w-3" />
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Ecosystem profile cards if present */}
        {(user.partnerProfile || user.vendorProfile || user.supportProfile) && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-brand-charcoal mb-4">
              <Handshake className="h-5 w-5 text-brand-blue" />
              Ecosystem Profile Status
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              {user.partnerProfile && (
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs font-semibold text-slate-500">Partner Account</p>
                  <p className="font-bold text-brand-charcoal mt-1">
                    {user.partnerProfile.companyName}
                  </p>
                  <p className="text-xs font-mono text-brand-dark mt-0.5">
                    {user.partnerProfile.partnerCode}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge variant="amber">{user.partnerProfile.status}</Badge>
                    <Link href="/partner" className="text-xs font-semibold text-brand-blue hover:underline">
                      Partner Home →
                    </Link>
                  </div>
                </div>
              )}

              {user.vendorProfile && (
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs font-semibold text-slate-500">Vendor Account</p>
                  <p className="font-bold text-brand-charcoal mt-1">
                    {user.vendorProfile.companyName}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Category: {user.vendorProfile.category ?? "General"}
                  </p>
                  <div className="mt-2">
                    <Badge variant="amber">{user.vendorProfile.status}</Badge>
                  </div>
                </div>
              )}

              {user.supportProfile && (
                <div className="rounded-lg border border-slate-200 p-4">
                  <p className="text-xs font-semibold text-slate-500">Support Account</p>
                  <p className="font-bold text-brand-charcoal mt-1">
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
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-card flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-base font-bold text-brand-charcoal">
              Need assistance or want to upgrade?
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Review product guides, compare plans, or reach out to our team directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/how-to-use"
              className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-brand-charcoal hover:bg-slate-50"
            >
              How to Use
            </Link>
            <Link
              href="/pricing-plan"
              className="rounded-full border border-brand-dark px-4 py-2 text-xs font-semibold text-brand-dark hover:bg-slate-50"
            >
              Pricing Plans
            </Link>
            <Link
              href="/contact"
              className="rounded-full bg-[#087CC1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#10243D] transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
