import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { employeeCreateSchema } from "@/lib/validations/hrms";
import { handlePrismaError, parsePagination } from "@/lib/security/http";
import { sanitizeText, normalizeEmail } from "@/lib/security/sanitize";
import { getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/services/audit.service";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const auth = await requireTenantSession(sp.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const { page, limit, skip } = parsePagination(sp, 50, 100);
  const q = sanitizeText(sp.get("q") ?? "");
  const status = sp.get("status") ?? "";

  const where = {
    organizationId: ctx.organizationId,
    ...(status && ["ACTIVE", "ON_LEAVE", "PROBATION", "ARCHIVED"].includes(status)
      ? { status: status as "ACTIVE" | "ON_LEAVE" | "PROBATION" | "ARCHIVED" }
      : {}),
    ...(q
      ? {
          OR: [
            { firstName: { contains: q, mode: "insensitive" as const } },
            { lastName: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { employeeCode: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, employees, departments, designations] = await Promise.all([
    prisma.employee.count({ where }),
    prisma.employee.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, title: true } },
      },
    }),
    prisma.department.findMany({
      where: { organizationId: ctx.organizationId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
    prisma.designation.findMany({
      where: { organizationId: ctx.organizationId },
      orderBy: { title: "asc" },
      select: { id: true, title: true, level: true },
    }),
  ]);

  // Redact confidential salary fields for non-HR / non-Admin roles
  const sanitized = employees.map((e) => ({
    ...e,
    baseSalaryCents: ctx.canViewSalary ? e.baseSalaryCents : null,
  }));

  return NextResponse.json({
    employees: sanitized,
    departments,
    designations,
    canViewSalary: ctx.canViewSalary,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const body = await request.json().catch(() => null);
  const parsed = employeeCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the employee details.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    let employeeCode = parsed.data.employeeCode?.trim().toUpperCase();
    if (!employeeCode) {
      const existingCodes = await prisma.employee.findMany({
        where: {
          organizationId: ctx.organizationId,
          employeeCode: { startsWith: "EMP-" },
        },
        select: { employeeCode: true },
      });
      let maxNum = 1000;
      for (const row of existingCodes) {
        const match = /^EMP-(\d+)$/.exec(row.employeeCode);
        if (match) {
          const n = Number.parseInt(match[1], 10);
          if (Number.isFinite(n) && n > maxNum) maxNum = n;
        }
      }
      employeeCode = `EMP-${String(maxNum + 1)}`;
    }

    const employee = await prisma.employee.create({
      data: {
        organizationId: ctx.organizationId,
        employeeCode,
        firstName: sanitizeText(parsed.data.firstName),
        lastName: sanitizeText(parsed.data.lastName),
        email: normalizeEmail(parsed.data.email),
        phone: parsed.data.phone ? sanitizeText(parsed.data.phone) : null,
        emergencyContact: parsed.data.emergencyContact
          ? sanitizeText(parsed.data.emergencyContact)
          : null,
        departmentId: parsed.data.departmentId || null,
        designationId: parsed.data.designationId || null,
        joiningDate: new Date(parsed.data.joiningDate),
        employmentType: parsed.data.employmentType,
        status: parsed.data.status,
        baseSalaryCents: ctx.canViewSalary ? parsed.data.baseSalaryCents ?? null : null,
        currency: parsed.data.currency,
        notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : null,
      },
      include: {
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, title: true } },
      },
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: "EMPLOYEE_CREATED",
      entityType: "Employee",
      entityId: employee.id,
      details: { organizationId: ctx.organizationId, employeeCode: employee.employeeCode },
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ employee }, { status: 201 });
  } catch (error) {
    return handlePrismaError(error, "Employee");
  }
}
