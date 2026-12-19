import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { candidateCreateSchema, vacancyCreateSchema } from "@/lib/validations/hrms";
import { handlePrismaError } from "@/lib/security/http";
import { sanitizeText, normalizeEmail } from "@/lib/security/sanitize";

export async function GET(request: NextRequest) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const orgWhere = { organizationId: ctx.organizationId };
  const [vacancies, candidates, departments] = await Promise.all([
    prisma.jobVacancy.findMany({
      where: orgWhere,
      orderBy: { createdAt: "desc" },
      include: {
        department: { select: { id: true, name: true } },
        _count: { select: { candidates: true } },
      },
    }),
    prisma.candidate.findMany({
      where: orgWhere,
      orderBy: { createdAt: "desc" },
      include: {
        vacancy: { select: { id: true, title: true } },
        interviews: { orderBy: { scheduledAt: "desc" }, take: 2 },
      },
    }),
    prisma.department.findMany({
      where: orgWhere,
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return NextResponse.json({ vacancies, candidates, departments, canManageHr: ctx.canManageHr });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  try {
    if (body.kind === "CANDIDATE") {
      const parsed = candidateCreateSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid candidate fields.", fieldErrors: parsed.error.flatten().fieldErrors },
          { status: 400 }
        );
      }
      const vac = await prisma.jobVacancy.findFirst({
        where: { id: parsed.data.vacancyId, organizationId: ctx.organizationId },
        select: { id: true },
      });
      if (!vac) {
        return NextResponse.json({ error: "Vacancy not found in organization." }, { status: 404 });
      }
      const candidate = await prisma.candidate.create({
        data: {
          organizationId: ctx.organizationId,
          vacancyId: vac.id,
          fullName: sanitizeText(parsed.data.fullName),
          email: normalizeEmail(parsed.data.email),
          phone: parsed.data.phone ? sanitizeText(parsed.data.phone) : null,
          notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : null,
        },
        include: { vacancy: { select: { id: true, title: true } }, interviews: true },
      });
      return NextResponse.json({ candidate }, { status: 201 });
    }

    const parsed = vacancyCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid vacancy fields.", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const vacancy = await prisma.jobVacancy.create({
      data: {
        organizationId: ctx.organizationId,
        title: sanitizeText(parsed.data.title),
        location: sanitizeText(parsed.data.location),
        departmentId: parsed.data.departmentId || null,
        description: parsed.data.description ? sanitizeText(parsed.data.description) : null,
      },
      include: {
        department: { select: { id: true, name: true } },
        _count: { select: { candidates: true } },
      },
    });
    return NextResponse.json({ vacancy }, { status: 201 });
  } catch (error) {
    return handlePrismaError(error, "Recruitment record");
  }
}
