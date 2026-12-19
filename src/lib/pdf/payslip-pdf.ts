/**
 * Pure zero-dependency PDF 1.4 generator for Global HR payslips.
 * Produces genuine, standards-compliant downloadable PDF binary bytes.
 */

function escapePdfText(text: string): string {
  return text
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)")
    .replace(/[^\x20-\x7E]/g, " ");
}

export interface PayslipPdfInput {
  organizationName: string;
  employeeName: string;
  employeeCode: string;
  periodMonth: string;
  status: string;
  currency: string;
  basicCents: number;
  allowanceCents: number;
  deductionCents: number;
  taxRatePercent: number;
  taxCents: number;
  netPayCents: number;
  generatedAtIso: string;
}

function money(cents: number, currency: string): string {
  return `${currency} ${(cents / 100).toFixed(2)}`;
}

export function buildPayslipPdf(input: PayslipPdfInput): Buffer {
  const grossCents = input.basicCents + input.allowanceCents;
  const lines = [
    "GLOBAL HR UK — EMPLOYEE PAYSLIP",
    `Organisation: ${input.organizationName}`,
    `Pay Period: ${input.periodMonth}   |   Status: ${input.status}`,
    "------------------------------------------------------------",
    `Employee Name: ${input.employeeName}`,
    `Employee Code: ${input.employeeCode}`,
    "------------------------------------------------------------",
    `Basic Salary:            ${money(input.basicCents, input.currency)}`,
    `Allowances:              ${money(input.allowanceCents, input.currency)}`,
    `Gross Pay:               ${money(grossCents, input.currency)}`,
    `Deductions:             -${money(input.deductionCents, input.currency)}`,
    `Configured Tax (${input.taxRatePercent}%):   -${money(input.taxCents, input.currency)}`,
    "------------------------------------------------------------",
    `NET PAY:                 ${money(input.netPayCents, input.currency)}`,
    "------------------------------------------------------------",
    "Note: Tax uses the organisation's configured rate only.",
    "No statutory UK tax or NI rule is hardcoded.",
    `Generated: ${input.generatedAtIso}`,
  ];

  const ops: string[] = [
    "BT",
    "/F1 14 Tf",
    "50 760 Td",
    `(${escapePdfText(lines[0])}) Tj`,
    "/F1 10 Tf",
    "0 -26 Td",
  ];

  for (let i = 1; i < lines.length; i++) {
    ops.push(`(${escapePdfText(lines[i])}) Tj`);
    if (i < lines.length - 1) ops.push("0 -18 Td");
  }
  ops.push("ET");

  const stream = ops.join("\n");
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, "ascii")} >>\nstream\n${stream}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "ascii");
}
