import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { handlePrismaError } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/services/audit.service";

const designationSchema = z.object({
  title: z.string().trim().min(2).max(120),
  level: z.string().trim().max(40).optional(),
});

export async function GET(request: NextRequest) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const designations = await prisma.designation.findMany({
    where: { organizationId: ctx.organizationId },
    orderBy: { title: "asc" },
    include: { _count: { select: { employees: true } } },
  });

  return NextResponse.json({ designations, canManageHr: ctx.canManageHr });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const body = await request.json().catch(() => null);
  const parsed = designationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid designation details.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const designation = await prisma.designation.create({
      data: {
        organizationId: ctx.organizationId,
        title: sanitizeText(parsed.data.title),
        level: parsed.data.level ? sanitizeText(parsed.data.level) : null,
      },
      include: { _count: { select: { employees: true } } },
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: "DESIGNATION_CREATED",
      entityType: "Designation",
      entityId: designation.id,
      details: { organizationId: ctx.organizationId, title: designation.title },
    });

    return NextResponse.json({ designation }, { status: 201 });
  } catch (error) {
    return handlePrismaError(error, "Designation");
  }
}
