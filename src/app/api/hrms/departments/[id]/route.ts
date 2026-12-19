import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { departmentSchema } from "@/lib/validations/hrms";
import { handlePrismaError, invalidIdResponse, isValidUuid } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/services/audit.service";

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
  if (!isValidUuid(id)) return invalidIdResponse("department");

  const body = await request.json().catch(() => null);
  const parsed = departmentSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid department update.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const existing = await prisma.department.findFirst({
    where: { id, organizationId: ctx.organizationId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Department not found." }, { status: 404 });
  }

  try {
    const department = await prisma.department.update({
      where: { id },
      data: {
        ...(parsed.data.name ? { name: sanitizeText(parsed.data.name) } : {}),
        ...(parsed.data.code !== undefined
          ? { code: parsed.data.code ? sanitizeText(parsed.data.code).toUpperCase() : null }
          : {}),
        ...(parsed.data.description !== undefined
          ? { description: parsed.data.description ? sanitizeText(parsed.data.description) : null }
          : {}),
      },
      include: { _count: { select: { employees: true, vacancies: true } } },
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: "DEPARTMENT_UPDATED",
      entityType: "Department",
      entityId: id,
      details: { organizationId: ctx.organizationId, name: department.name },
    });

    return NextResponse.json({ department });
  } catch (error) {
    return handlePrismaError(error, "Department");
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const { id } = await context.params;
  if (!isValidUuid(id)) return invalidIdResponse("department");

  const existing = await prisma.department.findFirst({
    where: { id, organizationId: ctx.organizationId },
    include: { _count: { select: { employees: true, vacancies: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Department not found." }, { status: 404 });
  }

  if (existing._count.employees > 0 || existing._count.vacancies > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete department while referenced by ${existing._count.employees} employee(s) and ${existing._count.vacancies} vacancy(s). Reassign them first.`,
      },
      { status: 409 }
    );
  }

  await prisma.department.delete({ where: { id } });

  await recordAuditLog({
    actorId: ctx.session.sub,
    action: "DEPARTMENT_DELETED",
    entityType: "Department",
    entityId: id,
    details: { organizationId: ctx.organizationId, name: existing.name },
  });

  return NextResponse.json({ deleted: true });
}
