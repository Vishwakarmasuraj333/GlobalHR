"use client";

import * as React from "react";
import { Wallet, Plus, Download, ShieldAlert, FileText } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { formatPriceCents } from "@/lib/utils";

interface PayrollRow {
  id: string;
  periodMonth: string;
  basicCents: number;
  allowanceCents: number;
  deductionCents: number;
  taxRatePercent: number;
  taxCents: number;
  netPayCents: number;
  currency: string;
  status: string;
  employee: { id: string; firstName: string; lastName: string; employeeCode: string };
}

interface EmpRef {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
  baseSalaryCents: number | null;
}

export default function PayrollPage() {
  const [runs, setRuns] = React.useState<PayrollRow[]>([]);
  const [employees, setEmployees] = React.useState<EmpRef[]>([]);
  const [forbidden, setForbidden] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = React.useState({
    employeeId: "",
    periodMonth: new Date().toISOString().slice(0, 7),
    basicGbp: "4000",
    allowanceGbp: "250",
    deductionGbp: "100",
    taxRatePercent: "0",
  });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/hrms/payroll");
    if (res.status === 403) {
      setForbidden(true);
      return;
    }
    const data = await res.json().catch(() => ({}));
    setRuns(data.runs ?? []);
    setEmployees(data.employees ?? []);
    if (!form.employeeId && data.employees?.[0]?.id) {
      setForm((f) => ({ ...f, employeeId: data.employees[0].id }));
    }
  }, [form.employeeId]);

  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (forbidden) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 flex items-center gap-3 text-amber-900">
        <ShieldAlert className="h-5 w-5 shrink-0" />
        <p className="text-sm font-medium">
          Payroll records are restricted to HR Managers and Administrators.
        </p>
      </div>
    );
  }

  const saveRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);
    const res = await fetch("/api/hrms/payroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeId: form.employeeId,
        periodMonth: form.periodMonth,
        basicCents: Math.round(Number(form.basicGbp) * 100),
        allowanceCents: Math.round(Number(form.allowanceGbp) * 100),
        deductionCents: Math.round(Number(form.deductionGbp) * 100),
        taxRatePercent: Number(form.taxRatePercent),
        currency: "GBP",
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setToast({ type: "success", message: "Payslip saved." });
      setOpen(false);
      load();
    } else {
      setToast({ type: "error", message: data.error ?? "Failed to save payslip." });
    }
  };

  const advanceStatus = async (id: string, status: "APPROVED" | "PAID") => {
    const res = await fetch(`/api/hrms/payroll/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setToast({ type: "success", message: `Payroll marked ${status}.` });
      load();
    } else {
      setToast({ type: "error", message: data.error ?? "Failed to update payroll status." });
    }
  };

  return (
    <div className="space-y-6">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
            <Wallet className="h-6 w-6 text-brand-blue" />
            Payroll Management
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Configure tax rates, allowances, and deductions per organisation and jurisdiction.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a href="/api/hrms/reports/export?type=payroll" className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-xs font-semibold hover:bg-slate-50">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
          <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">
            <Plus className="h-4 w-4" /> Process Payslip
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3.5">Period</th>
              <th className="px-4 py-3.5">Employee</th>
              <th className="px-4 py-3.5">Basic / Allowances</th>
              <th className="px-4 py-3.5">Tax %</th>
              <th className="px-4 py-3.5">Net Pay</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Workflow</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {runs.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                  No payroll runs recorded yet. Click <strong>Process Payslip</strong> to create one.
                </td>
              </tr>
            ) : (
              runs.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-mono text-xs">{r.periodMonth}</td>
                <td className="px-4 py-3 font-semibold text-brand-charcoal">
                  {r.employee.firstName} {r.employee.lastName}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {formatPriceCents(r.basicCents, r.currency)} + {formatPriceCents(r.allowanceCents, r.currency)}
                </td>
                <td className="px-4 py-3 text-xs">{r.taxRatePercent}%</td>
                <td className="px-4 py-3 font-bold text-brand-dark">
                  {formatPriceCents(r.netPayCents, r.currency)}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={r.status === "PAID" ? "green" : r.status === "APPROVED" ? "blue" : "amber"}>
                    {r.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                  <a
                    href={`/api/hrms/payroll/${r.id}/payslip`}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-brand-charcoal hover:bg-slate-50"
                  >
                    <FileText className="h-3 w-3" /> PDF
                  </a>
                  {r.status === "DRAFT" && (
                    <button type="button" onClick={() => advanceStatus(r.id, "APPROVED")} className="rounded bg-brand-blue px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-blue-hover">Approve</button>
                  )}
                  {r.status === "APPROVED" && (
                    <button type="button" onClick={() => advanceStatus(r.id, "PAID")} className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700">Mark Paid</button>
                  )}
                </td>
              </tr>
            ))
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} title="Process Monthly Payslip" onClose={() => setOpen(false)}>
        <form onSubmit={saveRun} className="space-y-3.5 text-sm">
          <select required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3">
            {employees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
          </select>
          <input required type="month" value={form.periodMonth} onChange={(e) => setForm({ ...form, periodMonth: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <div className="grid grid-cols-2 gap-3">
            <input required type="number" step="0.01" placeholder="Basic (GBP)" value={form.basicGbp} onChange={(e) => setForm({ ...form, basicGbp: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
            <input type="number" step="0.01" placeholder="Allowances (GBP)" value={form.allowanceGbp} onChange={(e) => setForm({ ...form, allowanceGbp: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" step="0.01" placeholder="Deductions (GBP)" value={form.deductionGbp} onChange={(e) => setForm({ ...form, deductionGbp: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
            <input type="number" min="0" max="75" step="0.5" placeholder="Configured Tax Rate %" value={form.taxRatePercent} onChange={(e) => setForm({ ...form, taxRatePercent: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-full border border-slate-300 px-5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="h-10 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">Save Payslip</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
