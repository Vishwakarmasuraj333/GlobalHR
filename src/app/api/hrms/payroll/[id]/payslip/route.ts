import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { buildPayslipPdf } from "@/lib/pdf/payslip-pdf";
import { invalidIdResponse, isValidUuid } from "@/lib/security/http";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireTenantSession(request.nextUrl.searchParams.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const forbidden = requireHrManager(ctx);
  if (forbidden) return forbidden;

  const { id } = await context.params;
  if (!isValidUuid(id)) return invalidIdResponse("payroll run");

  const run = await prisma.payrollRun.findFirst({
    where: { id, organizationId: ctx.organizationId },
    include: {
      organization: { select: { name: true } },
      employee: { select: { firstName: true, lastName: true, employeeCode: true } },
    },
  });
  if (!run) {
    return NextResponse.json({ error: "Payroll run not found." }, { status: 404 });
  }

  const pdfBytes = buildPayslipPdf({
    organizationName: run.organization.name,
    employeeName: `${run.employee.firstName} ${run.employee.lastName}`,
    employeeCode: run.employee.employeeCode,
    periodMonth: run.periodMonth,
    status: run.status,
    currency: run.currency,
    basicCents: run.basicCents,
    allowanceCents: run.allowanceCents,
    deductionCents: run.deductionCents,
    taxRatePercent: Number(run.taxRatePercent),
    taxCents: run.taxCents,
    netPayCents: run.netPayCents,
    generatedAtIso: new Date().toISOString(),
  });

  const safeCode = run.employee.employeeCode.replace(/[^a-zA-Z0-9_-]/g, "_");
  return new NextResponse(new Uint8Array(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="payslip-${safeCode}-${run.periodMonth}.pdf"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
