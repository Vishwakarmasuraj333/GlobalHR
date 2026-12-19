import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { leaveApplicationCreateSchema } from "@/lib/validations/hrms";
import { handlePrismaError } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";

export async function GET(request: NextRequest) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const orgWhere = { organizationId: ctx.organizationId };
  const [applications, leaveTypes, holidays, employees] = await Promise.all([
    prisma.leaveApplication.findMany({
      where: orgWhere,
      orderBy: { createdAt: "desc" },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        leaveType: { select: { id: true, name: true, isPaid: true, annualDays: true } },
      },
    }),
    prisma.leaveType.findMany({ where: orgWhere, orderBy: { name: "asc" } }),
    prisma.holiday.findMany({ where: orgWhere, orderBy: { date: "asc" } }),
    prisma.employee.findMany({
      where: { ...orgWhere, status: { not: "ARCHIVED" } },
      select: { id: true, firstName: true, lastName: true, employeeCode: true },
      orderBy: { firstName: "asc" },
    }),
  ]);

  return NextResponse.json({
    applications,
    leaveTypes,
    holidays,
    employees,
    canManageHr: ctx.canManageHr,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const body = await request.json().catch(() => null);
  const parsed = leaveApplicationCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your leave dates and fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const start = new Date(`${parsed.data.startDate}T00:00:00.000Z`);
  const end = new Date(`${parsed.data.endDate}T00:00:00.000Z`);
  if (end < start) {
    return NextResponse.json({ error: "End date cannot be before start date." }, { status: 400 });
  }
  const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1);

  const [emp, lt] = await Promise.all([
    prisma.employee.findFirst({
      where: { id: parsed.data.employeeId, organizationId: ctx.organizationId },
      select: { id: true, firstName: true, lastName: true },
    }),
    prisma.leaveType.findFirst({
      where: { id: parsed.data.leaveTypeId, organizationId: ctx.organizationId },
      select: { id: true, name: true },
    }),
  ]);

  if (!emp || !lt) {
    return NextResponse.json({ error: "Employee or leave type not found in organization." }, { status: 404 });
  }

  try {
    const application = await prisma.leaveApplication.create({
      data: {
        organizationId: ctx.organizationId,
        employeeId: emp.id,
        leaveTypeId: lt.id,
        startDate: start,
        endDate: end,
        days,
        reason: parsed.data.reason ? sanitizeText(parsed.data.reason) : null,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        leaveType: { select: { id: true, name: true, isPaid: true, annualDays: true } },
      },
    });
    return NextResponse.json({ application }, { status: 201 });
  } catch (error) {
    return handlePrismaError(error, "Leave application");
  }
}
