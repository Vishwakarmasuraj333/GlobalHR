import Link from "next/link";
import { BarChart3, Download, Users, Clock, CalendarDays, Wallet, ShieldCheck } from "lucide-react";
import { requireTenantSession } from "@/lib/auth/tenant";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const res = await requireTenantSession();
  const canViewSalary = !res.error && res.ctx.canViewSalary;

  const exports = [
    {
      title: "Employee Directory CSV",
      description: "Full active and archived roster with codes, departments, designations, and joining dates.",
      href: "/api/hrms/reports/export?type=employees",
      icon: Users,
      restricted: false,
    },
    {
      title: "Attendance & Overtime CSV",
      description: "Daily check-ins, statuses, worked minutes, and overtime hours across your tenant.",
      href: "/api/hrms/reports/export?type=attendance",
      icon: Clock,
      restricted: false,
    },
    {
      title: "Leave Applications CSV",
      description: "Complete leave request log with categories, date spans, day totals, and review statuses.",
      href: "/api/hrms/reports/export?type=leave",
      icon: CalendarDays,
      restricted: false,
    },
    ...(canViewSalary
      ? [
          {
            title: "Payroll Summary CSV",
            description: "Monthly basic salary, allowances, deductions, configurable tax %, and net pay.",
            href: "/api/hrms/reports/export?type=payroll",
            icon: Wallet,
            restricted: true,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-brand-blue" />
          Reports &amp; Exports
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Download real-time workforce, attendance, leave, and payroll CSV reports for your organisation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {exports.map((ex) => {
          const Icon = ex.icon;
          return (
            <div key={ex.href} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between gap-4">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue-light text-brand-dark">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-heading text-base font-bold text-brand-charcoal">
                    {ex.title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {ex.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                {ex.restricted ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                    <ShieldCheck className="h-3.5 w-3.5" /> HR / Admin Restricted
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-slate-400">Tenant-scoped CSV</span>
                )}
                <a
                  href={ex.href}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-dark px-4 text-xs font-semibold text-white hover:bg-brand-dark-hover"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download CSV
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-xs text-slate-500">
        Need custom analytics or executive exports?{" "}
        <Link href="/hrms/support" className="font-semibold text-brand-blue hover:underline">
          Raise a support ticket
        </Link>{" "}
        inside your workspace.
      </div>
    </div>
  );
}
