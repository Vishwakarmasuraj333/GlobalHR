import Link from "next/link";
import {
  Users,
  Clock,
  CalendarDays,
  Wallet,
  Briefcase,
  Award,
  LifeBuoy,
  Building2,
  ArrowRight,
  Download,
} from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/Badge";
import { formatDate, formatPriceCents } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HrmsOverviewPage() {
  const session = await getServerSession();
  const res = await requireTenantSession();
  if (res.error || !session) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        No organization workspace is currently assigned to your account. Please contact your administrator.
      </div>
    );
  }
  const { ctx } = res;
  const orgWhere = { organizationId: ctx.organizationId };
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [
    employees,
    activeEmployees,
    departments,
    todayPresent,
    pendingLeaves,
    openVacancies,
    candidates,
    reviews,
    openTickets,
    payrollRuns,
    recentAttendance,
    recentLeaves,
    deptBreakdown,
  ] = await Promise.all([
    prisma.employee.count({ where: orgWhere }),
    prisma.employee.count({ where: { ...orgWhere, status: "ACTIVE" } }),
    prisma.department.count({ where: orgWhere }),
    prisma.attendanceRecord.count({
      where: { ...orgWhere, workDate: today, status: { in: ["PRESENT", "REMOTE", "LATE"] } },
    }),
    prisma.leaveApplication.count({ where: { ...orgWhere, status: "PENDING" } }),
    prisma.jobVacancy.count({ where: { ...orgWhere, status: "OPEN" } }),
    prisma.candidate.count({ where: orgWhere }),
    prisma.performanceReview.count({ where: orgWhere }),
    prisma.supportTicket.count({
      where: { ...orgWhere, status: { in: ["OPEN", "PENDING"] } },
    }),
    ctx.canViewSalary
      ? prisma.payrollRun.findMany({ where: orgWhere, select: { netPayCents: true, currency: true } })
      : Promise.resolve([]),
    prisma.attendanceRecord.findMany({
      where: { ...orgWhere, workDate: today },
      include: { employee: { select: { firstName: true, lastName: true, employeeCode: true } } },
      take: 6,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.leaveApplication.findMany({
      where: orgWhere,
      include: {
        employee: { select: { firstName: true, lastName: true } },
        leaveType: { select: { name: true } },
      },
      take: 5,
      orderBy: { createdAt: "desc" },
    }),
    prisma.department.findMany({
      where: orgWhere,
      include: { _count: { select: { employees: true } } },
      orderBy: { name: "asc" },
    }),
  ]);

  const totalPayrollCents = payrollRuns.reduce((sum, r) => sum + r.netPayCents, 0);
  const maxDeptCount = Math.max(1, ...deptBreakdown.map((d) => d._count.employees));

  const kpis = [
    { label: "Total Employees", value: employees, sub: `${activeEmployees} active`, icon: Users, href: "/hrms/employees", color: "text-brand-dark bg-brand-blue-light" },
    { label: "Present Today", value: todayPresent, sub: `of ${employees} staff`, icon: Clock, href: "/hrms/attendance", color: "text-emerald-700 bg-emerald-50" },
    { label: "Pending Leave", value: pendingLeaves, sub: "awaiting review", icon: CalendarDays, href: "/hrms/leave", color: "text-amber-700 bg-amber-50" },
    { label: "Open Vacancies", value: openVacancies, sub: `${candidates} candidates`, icon: Briefcase, href: "/hrms/recruitment", color: "text-sky-700 bg-sky-50" },
    { label: "Performance Reviews", value: reviews, sub: "appraisals logged", icon: Award, href: "/hrms/performance", color: "text-indigo-700 bg-indigo-50" },
    { label: "Open Support Tickets", value: openTickets, sub: "active requests", icon: LifeBuoy, href: "/hrms/support", color: "text-rose-700 bg-rose-50" },
    { label: "Departments", value: departments, sub: "active teams", icon: Building2, href: "/hrms/departments", color: "text-slate-700 bg-slate-100" },
    ...(ctx.canViewSalary
      ? [{ label: "Monthly Payroll", value: formatPriceCents(totalPayrollCents, "GBP"), sub: `${payrollRuns.length} payslips`, icon: Wallet, href: "/hrms/payroll", color: "text-brand-orange-accent bg-orange-50" }]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#045089] to-[#23A7DF] p-6 text-white shadow-card">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-100">
            Live Database Overview
          </p>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-bold">
            Enterprise HRMS Dashboard
          </h1>
          <p className="mt-1 text-sm text-white/90">
            Every metric, attendance row, leave request, and payroll total is queried live from PostgreSQL with strict tenant isolation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <a
            href="/api/hrms/reports/export?type=employees"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Export Employees CSV
          </a>
          <Link
            href="/hrms/employees"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-orange px-4 text-xs font-bold text-slate-950 hover:bg-brand-orange-hover hover:text-white transition-colors"
          >
            Manage Team
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-blue/50 hover:shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  {kpi.label}
                </span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-heading text-2xl font-extrabold text-brand-charcoal">
                {kpi.value}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 group-hover:text-brand-blue transition-colors">
                {kpi.sub} →
              </p>
            </Link>
          );
        })}
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Department Headcount Chart */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-base font-bold text-brand-charcoal">
            Headcount by Department
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Live employee distribution across active departments
          </p>
          <div className="mt-5 space-y-4">
            {deptBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500">No departments created yet.</p>
            ) : (
              deptBreakdown.map((d) => {
                const pct = Math.round((d._count.employees / maxDeptCount) * 100);
                return (
                  <div key={d.id}>
                    <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                      <span className="text-brand-charcoal">{d.name}</span>
                      <span className="text-brand-dark">{d._count.employees}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-dark to-brand-blue transition-all duration-500"
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Today's Attendance */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-heading text-base font-bold text-brand-charcoal">
                Today&apos;s Attendance
              </h2>
              <p className="text-xs text-slate-500">Latest check-ins and status logs</p>
            </div>
            <Link href="/hrms/attendance" className="text-xs font-semibold text-brand-blue hover:text-brand-dark">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[420px]">
              <thead className="border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Employee</th>
                  <th className="py-2 px-3 font-semibold">Code</th>
                  <th className="py-2 px-3 font-semibold">Hours</th>
                  <th className="py-2 pl-3 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAttendance.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      No attendance records logged for today yet.
                    </td>
                  </tr>
                ) : (
                  recentAttendance.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-semibold text-brand-charcoal">
                        {a.employee.firstName} {a.employee.lastName}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">
                        {a.employee.employeeCode}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {(a.workedMinutes / 60).toFixed(1)}h
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <Badge
                          variant={
                            a.status === "PRESENT" || a.status === "REMOTE"
                              ? "green"
                              : a.status === "LATE"
                                ? "amber"
                                : "red"
                          }
                        >
                          {a.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Leave Applications */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-base font-bold text-brand-charcoal">
            Recent Leave Requests
          </h2>
          <Link href="/hrms/leave" className="text-xs font-semibold text-brand-blue hover:text-brand-dark">
            Manage leave →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[500px]">
            <thead className="border-b border-slate-200 text-slate-500 uppercase">
              <tr>
                <th className="py-2 pr-3 font-semibold">Employee</th>
                <th className="py-2 px-3 font-semibold">Type</th>
                <th className="py-2 px-3 font-semibold">Dates</th>
                <th className="py-2 px-3 font-semibold">Days</th>
                <th className="py-2 pl-3 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentLeaves.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    No leave applications yet.
                  </td>
                </tr>
              ) : (
                recentLeaves.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-semibold text-brand-charcoal">
                      {l.employee.firstName} {l.employee.lastName}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{l.leaveType.name}</td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {formatDate(l.startDate)} – {formatDate(l.endDate)}
                    </td>
                    <td className="py-2.5 px-3 font-semibold">{l.days}</td>
                    <td className="py-2.5 pl-3 text-right">
                      <Badge
                        variant={
                          l.status === "APPROVED"
                            ? "green"
                            : l.status === "REJECTED"
                              ? "red"
                              : "amber"
                        }
                      >
                        {l.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
