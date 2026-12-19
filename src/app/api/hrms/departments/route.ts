import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { departmentSchema } from "@/lib/validations/hrms";
import { handlePrismaError } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/services/audit.service";

export async function GET(request: NextRequest) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const departments = await prisma.department.findMany({
    where: { organizationId: ctx.organizationId },
    orderBy: { name: "asc" },
    include: { _count: { select: { employees: true, vacancies: true } } },
  });

  return NextResponse.json({ departments, canManageHr: ctx.canManageHr });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const body = await request.json().catch(() => null);
  const parsed = departmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid department details.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const department = await prisma.department.create({
      data: {
        organizationId: ctx.organizationId,
        name: sanitizeText(parsed.data.name),
        code: parsed.data.code ? sanitizeText(parsed.data.code).toUpperCase() : null,
        description: parsed.data.description ? sanitizeText(parsed.data.description) : null,
      },
      include: { _count: { select: { employees: true, vacancies: true } } },
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: "DEPARTMENT_CREATED",
      entityType: "Department",
      entityId: department.id,
      details: { organizationId: ctx.organizationId, name: department.name },
    });

    return NextResponse.json({ department }, { status: 201 });
  } catch (error) {
    return handlePrismaError(error, "Department");
  }
}
