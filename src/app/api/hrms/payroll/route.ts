import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { payrollCreateSchema } from "@/lib/validations/hrms";
import { handlePrismaError } from "@/lib/security/http";
import { recordAuditLog } from "@/services/audit.service";

export async function GET(request: NextRequest) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const [runs, employees] = await Promise.all([
    prisma.payrollRun.findMany({
      where: { organizationId: ctx.organizationId },
      orderBy: [{ periodMonth: "desc" }, { createdAt: "desc" }],
      include: {
        employee: {
          select: { id: true, firstName: true, lastName: true, employeeCode: true },
        },
      },
    }),
    prisma.employee.findMany({
      where: { organizationId: ctx.organizationId, status: { not: "ARCHIVED" } },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeCode: true,
        baseSalaryCents: true,
        currency: true,
      },
      orderBy: { firstName: "asc" },
    }),
  ]);

  return NextResponse.json({
    runs: runs.map((r) => ({ ...r, taxRatePercent: Number(r.taxRatePercent) })),
    employees,
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireTenantSession();
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const body = await request.json().catch(() => null);
  const parsed = payrollCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payroll payload.", fieldErrors: parsed.error.flatten().fieldErrors },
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

  const gross = parsed.data.basicCents + parsed.data.allowanceCents;
  const taxCents = Math.round(gross * (parsed.data.taxRatePercent / 100));
  const netPayCents = Math.max(0, gross - parsed.data.deductionCents - taxCents);

  try {
    const run = await prisma.payrollRun.upsert({
      where: {
        employeeId_periodMonth: {
          employeeId: emp.id,
          periodMonth: parsed.data.periodMonth,
        },
      },
      update: {
        basicCents: parsed.data.basicCents,
        allowanceCents: parsed.data.allowanceCents,
        deductionCents: parsed.data.deductionCents,
        taxRatePercent: parsed.data.taxRatePercent,
        taxCents,
        netPayCents,
        currency: parsed.data.currency,
      },
      create: {
        organizationId: ctx.organizationId,
        employeeId: emp.id,
        periodMonth: parsed.data.periodMonth,
        basicCents: parsed.data.basicCents,
        allowanceCents: parsed.data.allowanceCents,
        deductionCents: parsed.data.deductionCents,
        taxRatePercent: parsed.data.taxRatePercent,
        taxCents,
        netPayCents,
        currency: parsed.data.currency,
        status: "DRAFT",
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: "PAYROLL_RUN_SAVED",
      entityType: "PayrollRun",
      entityId: run.id,
      details: { organizationId: ctx.organizationId, periodMonth: run.periodMonth },
    });

    return NextResponse.json(
      { run: { ...run, taxRatePercent: Number(run.taxRatePercent) } },
      { status: 201 }
    );
  } catch (error) {
    return handlePrismaError(error, "Payroll run");
  }
}
