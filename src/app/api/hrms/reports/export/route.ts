import { NextRequest, NextResponse } from "next/server";
import { requireHrManager, requireTenantSession } from "@/lib/auth/tenant";
import { prisma } from "@/lib/db/prisma";
import { sanitizeCsvCell } from "@/lib/security/http";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const auth = await requireTenantSession(sp.get("organizationId"));
  if (auth.error) return auth.error;
  const { ctx } = auth;

  const ALLOWED_TYPES = new Set(["employees", "payroll", "attendance", "leave"]);
  const type = (sp.get("type") ?? "employees").toLowerCase();
  if (!ALLOWED_TYPES.has(type)) {
    return NextResponse.json(
      { error: "Invalid report type. Use employees, payroll, attendance, or leave." },
      { status: 400 }
    );
  }
  const orgWhere = { organizationId: ctx.organizationId };
  let csv = "";

  if (type === "payroll") {
    const forbidden = requireHrManager(ctx);
    if (forbidden) return forbidden;
    const rows = await prisma.payrollRun.findMany({
      where: orgWhere,
      orderBy: { periodMonth: "desc" },
      include: { employee: { select: { employeeCode: true, firstName: true, lastName: true } } },
    });
    csv = [
      ["Period", "Employee Code", "Employee", "Basic", "Allowances", "Deductions", "Tax %", "Tax", "Net Pay", "Currency", "Status"]
        .map(sanitizeCsvCell)
        .join(","),
      ...rows.map((r) =>
        [
          r.periodMonth,
          r.employee.employeeCode,
          `${r.employee.firstName} ${r.employee.lastName}`,
          (r.basicCents / 100).toFixed(2),
          (r.allowanceCents / 100).toFixed(2),
          (r.deductionCents / 100).toFixed(2),
          String(r.taxRatePercent),
          (r.taxCents / 100).toFixed(2),
          (r.netPayCents / 100).toFixed(2),
          r.currency,
          r.status,
        ]
          .map(sanitizeCsvCell)
          .join(",")
      ),
    ].join("\n");
  } else if (type === "attendance") {
    const rows = await prisma.attendanceRecord.findMany({
      where: orgWhere,
      orderBy: { workDate: "desc" },
      include: { employee: { select: { employeeCode: true, firstName: true, lastName: true } } },
    });
    csv = [
      ["Date", "Employee Code", "Employee", "Status", "Worked Minutes", "Overtime Minutes", "Notes"]
        .map(sanitizeCsvCell)
        .join(","),
      ...rows.map((r) =>
        [
          r.workDate.toISOString().slice(0, 10),
          r.employee.employeeCode,
          `${r.employee.firstName} ${r.employee.lastName}`,
          r.status,
          r.workedMinutes,
          r.overtimeMinutes,
          r.notes ?? "",
        ]
          .map(sanitizeCsvCell)
          .join(",")
      ),
    ].join("\n");
  } else if (type === "leave") {
    const rows = await prisma.leaveApplication.findMany({
      where: orgWhere,
      orderBy: { createdAt: "desc" },
      include: {
        employee: { select: { employeeCode: true, firstName: true, lastName: true } },
        leaveType: { select: { name: true } },
      },
    });
    csv = [
      ["Employee Code", "Employee", "Leave Type", "Start Date", "End Date", "Days", "Status", "Reason"]
        .map(sanitizeCsvCell)
        .join(","),
      ...rows.map((r) =>
        [
          r.employee.employeeCode,
          `${r.employee.firstName} ${r.employee.lastName}`,
          r.leaveType.name,
          r.startDate.toISOString().slice(0, 10),
          r.endDate.toISOString().slice(0, 10),
          r.days,
          r.status,
          r.reason ?? "",
        ]
          .map(sanitizeCsvCell)
          .join(",")
      ),
    ].join("\n");
  } else {
    const rows = await prisma.employee.findMany({
      where: orgWhere,
      orderBy: { employeeCode: "asc" },
      include: {
        department: { select: { name: true } },
        designation: { select: { title: true } },
      },
    });
    csv = [
      ["Code", "First Name", "Last Name", "Email", "Department", "Designation", "Type", "Status", "Joining Date"]
        .map(sanitizeCsvCell)
        .join(","),
      ...rows.map((e) =>
        [
          e.employeeCode,
          e.firstName,
          e.lastName,
          e.email,
          e.department?.name ?? "",
          e.designation?.title ?? "",
          e.employmentType,
          e.status,
          e.joiningDate.toISOString().slice(0, 10),
        ]
          .map(sanitizeCsvCell)
          .join(",")
      ),
    ].join("\n");
  }

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="global-hr-${type}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
