import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { payrollUpdateSchema } from "@/lib/validations/hrms";
import { handlePrismaError, invalidIdResponse, isValidUuid } from "@/lib/security/http";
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
  if (!isValidUuid(id)) return invalidIdResponse("payroll run");

  const body = await request.json().catch(() => null);
  const parsed = payrollUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payroll status." }, { status: 400 });
  }

  const existing = await prisma.payrollRun.findFirst({
    where: { id, organizationId: ctx.organizationId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Payroll run not found." }, { status: 404 });
  }

  try {
    const run = await prisma.payrollRun.update({
      where: { id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.status === "PAID" ? { paidAt: new Date() } : {}),
      },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, employeeCode: true } },
      },
    });

    await recordAuditLog({
      actorId: ctx.session.sub,
      action: `PAYROLL_${parsed.data.status}`,
      entityType: "PayrollRun",
      entityId: id,
      details: { organizationId: ctx.organizationId },
    });

    return NextResponse.json({ run: { ...run, taxRatePercent: Number(run.taxRatePercent) } });
  } catch (error) {
    return handlePrismaError(error, "Payroll run");
  }
}
