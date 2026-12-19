import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { employeeUpdateSchema } from "@/lib/validations/hrms";
import { handlePrismaError, invalidIdResponse, isValidUuid } from "@/lib/security/http";
import { sanitizeText, normalizeEmail } from "@/lib/security/sanitize";
import { getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/services/audit.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const { id } = await context.params;
  if (!isValidUuid(id)) return invalidIdResponse("employee");

  const employee = await prisma.employee.findFirst({
    where: { id, organizationId: ctx.organizationId },
    include: {
      department: { select: { id: true, name: true } },
      designation: { select: { id: true, title: true } },
    },
  });
  if (!employee) {
    return NextResponse.json({ error: "Employee not found." }, { status: 404 });
  }

  return NextResponse.json({
    employee: {
      ...employee,
      baseSalaryCents: ctx.canViewSalary ? employee.baseSalaryCents : null,
    },
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const { id } = await context.params;
  if (!isValidUuid(id)) return invalidIdResponse("employee");

  const body = await request.json().catch(() => null);
  const parsed = employeeUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid employee update payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const existing = await prisma.employee.findFirst({
    where: { id, organizationId: ctx.organizationId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Employee not found." }, { status: 404 });
  }

  try {
    const updated = await prisma.employee.update({
      where: { id },
      data: {
        ...(parsed.data.firstName ? { firstName: sanitizeText(parsed.data.firstName) } : {}),
        ...(parsed.data.lastName ? { lastName: sanitizeText(parsed.data.lastName) } : {}),
        ...(parsed.data.email ? { email: normalizeEmail(parsed.data.email) } : {}),
        ...(parsed.data.phone !== undefined
          ? { phone: parsed.data.phone ? sanitizeText(parsed.data.phone) : null }
          : {}),
        ...(parsed.data.emergencyContact !== undefined
          ? {
              emergencyContact: parsed.data.emergencyContact
                ? sanitizeText(parsed.data.emergencyContact)
                : null,
            }
          : {}),
        ...(parsed.data.departmentId !== undefined
          ? { departmentId: parsed.data.departmentId || null }
          : {}),
        ...(parsed.data.designationId !== undefined
          ? { designationId: parsed.data.designationId || null }
          : {}),
        ...(parsed.data.employmentType ? { employmentType: parsed.data.employmentType } : {}),
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(ctx.canViewSalary && parsed.data.baseSalaryCents !== undefined
          ? { baseSalaryCents: parsed.data.baseSalaryCents }
          : {}),
        ...(parsed.data.notes !== undefined
          ? { notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : null }
          : {}),
      },
      include: {
        department: { select: { id: true, name: true } },
        designation: { select: { id: true, title: true } },
      },
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: "EMPLOYEE_UPDATED",
      entityType: "Employee",
      entityId: id,
      details: { organizationId: ctx.organizationId, status: updated.status },
      ipAddress: getClientIp(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json({ employee: updated });
  } catch (error) {
    return handlePrismaError(error, "Employee");
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const { id } = await context.params;
  if (!isValidUuid(id)) return invalidIdResponse("employee");

  const existing = await prisma.employee.findFirst({
    where: { id, organizationId: ctx.organizationId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Employee not found." }, { status: 404 });
  }

  // Soft-archive to preserve historical payroll/attendance/audit integrity
  const archived = await prisma.employee.update({
    where: { id },
    data: { status: "ARCHIVED" },
  });

  await recordAuditLog({
    actorId: ctx.session.sub,
    action: "EMPLOYEE_ARCHIVED",
    entityType: "Employee",
    entityId: id,
    details: { organizationId: ctx.organizationId },
    ipAddress: getClientIp(request.headers),
    userAgent: request.headers.get("user-agent"),
  });

  return NextResponse.json({ employee: archived });
}
