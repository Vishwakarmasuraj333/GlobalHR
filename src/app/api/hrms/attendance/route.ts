import { NextRequest, NextResponse } from "next/server";
import { requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { attendanceCreateSchema } from "@/lib/validations/hrms";
import { handlePrismaError } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const auth = await requireTenantSession(sp.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const dateFilter = sp.get("date");
  const where = {
    organizationId: ctx.organizationId,
    ...(dateFilter && /^\d{4}-\d{2}-\d{2}$/.test(dateFilter)
      ? { workDate: new Date(`${dateFilter}T00:00:00.000Z`) }
      : {}),
  };

  const [records, employees] = await Promise.all([
    prisma.attendanceRecord.findMany({
      where,
      orderBy: [{ workDate: "desc" }, { updatedAt: "desc" }],
      take: 100,
      include: {
        employee: {
          select: { id: true, firstName: true, lastName: true, employeeCode: true },
        },
      },
    }),
    prisma.employee.findMany({
      where: { organizationId: ctx.organizationId, status: { not: "ARCHIVED" } },
      select: { id: true, firstName: true, lastName: true, employeeCode: true },
      orderBy: { firstName: "asc" },
    }),
  ]);

  return NextResponse.json({ records, employees });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const body = await request.json().catch(() => null);
  const parsed = attendanceCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid attendance payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Enforce tenant ownership of target employee
  const employee = await prisma.employee.findFirst({
    where: { id: parsed.data.employeeId, organizationId: ctx.organizationId },
    select: { id: true },
  });
  if (!employee) {
    return NextResponse.json({ error: "Employee not found in your organization." }, { status: 404 });
  }

  const workDate = new Date(`${parsed.data.workDate}T00:00:00.000Z`);
  const now = new Date();

  try {
    const existing = await prisma.attendanceRecord.findUnique({
      where: { employeeId_workDate: { employeeId: employee.id, workDate } },
    });

    if (parsed.data.action === "CHECK_IN") {
      const record = await prisma.attendanceRecord.upsert({
        where: { employeeId_workDate: { employeeId: employee.id, workDate } },
        update: {
          checkInAt: existing?.checkInAt ?? now,
          status: parsed.data.status,
          notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : existing?.notes,
        },
        create: {
          organizationId: ctx.organizationId,
          employeeId: employee.id,
          workDate,
          checkInAt: now,
          status: parsed.data.status,
          notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : null,
        },
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        },
      });
      return NextResponse.json({ record }, { status: 201 });
    }

    if (parsed.data.action === "CHECK_OUT") {
      const checkIn = existing?.checkInAt ?? now;
      const workedMinutes = Math.max(0, Math.round((now.getTime() - checkIn.getTime()) / 60_000));
      const overtimeMinutes = Math.max(0, workedMinutes - 480);
      const record = await prisma.attendanceRecord.upsert({
        where: { employeeId_workDate: { employeeId: employee.id, workDate } },
        update: {
          checkOutAt: now,
          workedMinutes,
          overtimeMinutes,
        },
        create: {
          organizationId: ctx.organizationId,
          employeeId: employee.id,
          workDate,
          checkInAt: checkIn,
          checkOutAt: now,
          workedMinutes,
          overtimeMinutes,
          status: "PRESENT",
        },
        include: {
          employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
        },
      });
      return NextResponse.json({ record }, { status: 200 });
    }

    const record = await prisma.attendanceRecord.upsert({
      where: { employeeId_workDate: { employeeId: employee.id, workDate } },
      update: {
        status: parsed.data.status,
        workedMinutes: parsed.data.workedMinutes ?? existing?.workedMinutes ?? 480,
        overtimeMinutes: parsed.data.overtimeMinutes ?? existing?.overtimeMinutes ?? 0,
        notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : null,
      },
      create: {
        organizationId: ctx.organizationId,
        employeeId: employee.id,
        workDate,
        status: parsed.data.status,
        workedMinutes: parsed.data.workedMinutes ?? (parsed.data.status === "ABSENT" ? 0 : 480),
        overtimeMinutes: parsed.data.overtimeMinutes ?? 0,
        notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : null,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });
    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    return handlePrismaError(error, "Attendance record");
  }
}
