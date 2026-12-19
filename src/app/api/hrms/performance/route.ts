import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { reviewCreateSchema } from "@/lib/validations/hrms";
import { handlePrismaError } from "@/lib/security/http";
import { sanitizeText } from "@/lib/security/sanitize";

export async function GET(request: NextRequest) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const orgWhere = { organizationId: ctx.organizationId };
  const [reviews, employees] = await Promise.all([
    prisma.performanceReview.findMany({
      where: orgWhere,
      orderBy: { createdAt: "desc" },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    }),
    prisma.employee.findMany({
      where: { ...orgWhere, status: { not: "ARCHIVED" } },
      select: { id: true, firstName: true, lastName: true, employeeCode: true },
      orderBy: { firstName: "asc" },
    }),
  ]);

  return NextResponse.json({ reviews, employees, canManageHr: ctx.canManageHr });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const body = await request.json().catch(() => null);
  const parsed = reviewCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid review fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const emp = await prisma.employee.findFirst({
    where: { id: parsed.data.employeeId, organizationId: ctx.organizationId },
    select: { id: true },
  });
  if (!emp) {
    return NextResponse.json({ error: "Employee not found in organization." }, { status: 404 });
  }

  try {
    const review = await prisma.performanceReview.create({
      data: {
        organizationId: ctx.organizationId,
        employeeId: emp.id,
        cycle: sanitizeText(parsed.data.cycle),
        goals: parsed.data.goals ? sanitizeText(parsed.data.goals) : null,
        selfAssessment: parsed.data.selfAssessment ? sanitizeText(parsed.data.selfAssessment) : null,
        managerNote: parsed.data.managerNote ? sanitizeText(parsed.data.managerNote) : null,
        rating: parsed.data.rating ?? null,
        status: parsed.data.status,
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return handlePrismaError(error, "Performance review");
  }
}
