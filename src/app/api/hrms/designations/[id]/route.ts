import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { handlePrismaError, invalidIdResponse, isValidUuid } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/services/audit.service";

const designationUpdateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  level: z.string().trim().max(40).nullable().optional(),
});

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
  if (!isValidUuid(id)) return invalidIdResponse("designation");

  const body = await request.json().catch(() => null);
  const parsed = designationUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid designation update.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const existing = await prisma.designation.findFirst({
    where: { id, organizationId: ctx.organizationId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Designation not found." }, { status: 404 });
  }

  try {
    const designation = await prisma.designation.update({
      where: { id },
      data: {
        ...(parsed.data.title ? { title: sanitizeText(parsed.data.title) } : {}),
        ...(parsed.data.level !== undefined
          ? { level: parsed.data.level ? sanitizeText(parsed.data.level) : null }
          : {}),
      },
      include: { _count: { select: { employees: true } } },
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: "DESIGNATION_UPDATED",
      entityType: "Designation",
      entityId: id,
      details: { organizationId: ctx.organizationId, title: designation.title },
    });

    return NextResponse.json({ designation });
  } catch (error) {
    return handlePrismaError(error, "Designation");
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
  if (!isValidUuid(id)) return invalidIdResponse("designation");

  const existing = await prisma.designation.findFirst({
    where: { id, organizationId: ctx.organizationId },
    include: { _count: { select: { employees: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Designation not found." }, { status: 404 });
  }

  if (existing._count.employees > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete designation while assigned to ${existing._count.employees} employee(s). Reassign them first.`,
      },
      { status: 409 }
    );
  }

  await prisma.designation.delete({ where: { id } });

  await recordAuditLog({
    actorId: ctx.session.sub,
    action: "DESIGNATION_DELETED",
    entityType: "Designation",
    entityId: id,
    details: { organizationId: ctx.organizationId, title: existing.title },
  });

  return NextResponse.json({ deleted: true });
}
