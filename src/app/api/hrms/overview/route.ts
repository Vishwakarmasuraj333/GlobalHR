import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";

export async function GET(request: NextRequest) {
  const res = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (res.error) return res.error;
  const { ctx } = res;

  const orgWhere = { organizationId: ctx.organizationId };
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [
    org,
    employeeCount,
    activeEmployees,
    departmentCount,
    todayPresent,
    pendingLeave,
    openVacancies,
    candidatesCount,
    reviewCount,
    openTickets,
    unreadNotifications,
    payrollRuns,
    recentAttendance,
    recentLeaves,
  ] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: ctx.organizationId },
      select: { id: true, name: true, slug: true, status: true },
    }),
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
    prisma.supportTicket.count({ where: { ...orgWhere, status: { in: ["OPEN", "PENDING"] } } }),
    prisma.notification.count({ where: { userId: ctx.session.sub, isRead: false } }),
    ctx.canViewSalary
      ? prisma.payrollRun.findMany({
          where: orgWhere,
          select: { netPayCents: true, currency: true, status: true, periodMonth: true },
        })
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
  ]);

  const payrollTotalCents = payrollRuns.reduce((sum, r) => sum + r.netPayCents, 0);

  return NextResponse.json({
    organization: org,
    metrics: {
      employeeCount,
      activeEmployees,
      departmentCount,
      todayPresent,
      pendingLeave,
      openVacancies,
      candidatesCount,
      reviewCount,
      openTickets,
      unreadNotifications,
      payrollTotalCents: ctx.canViewSalary ? payrollTotalCents : null,
      payrollRunsCount: ctx.canViewSalary ? payrollRuns.length : null,
    },
    recentAttendance,
    recentLeaves,
    permissions: {
      canManageHr: ctx.canManageHr,
      canViewSalary: ctx.canViewSalary,
      isAdmin: ctx.isAdmin,
    },
  });
}
