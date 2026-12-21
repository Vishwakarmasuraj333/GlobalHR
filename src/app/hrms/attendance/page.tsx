"use client";

import * as React from "react";
import Link from "next/link";
import { Clock, LogIn, LogOut, Download, Plus, Users, CheckCircle2, AlertTriangle, Timer } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatDate } from "@/lib/utils";

interface AttRecord {
  id: string;
  workDate: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  workedMinutes: number;
  overtimeMinutes: number;
  status: string;
  notes: string | null;
  employee: { id: string; firstName: string; lastName: string; employeeCode: string };
}

interface EmpRef {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
}

function formatUtcTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${d.toISOString().slice(11, 16)} UTC`;
}

export default function AttendancePage() {
  const [records, setRecords] = React.useState<AttRecord[]>([]);
  const [employees, setEmployees] = React.useState<EmpRef[]>([]);
  const [selectedEmp, setSelectedEmp] = React.useState("");
  const [workDate, setWorkDate] = React.useState("2026-12-21");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);

  // Manual Log / Correction modal
  const [logOpen, setLogOpen] = React.useState(false);
  const [logForm, setLogForm] = React.useState({
    employeeId: "",
    workDate: "2026-12-21",
    status: "PRESENT",
    workedHours: "8",
    overtimeHours: "0",
    notes: "",
  });

  React.useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setWorkDate(today);
    setLogForm((f) => ({ ...f, workDate: today }));
  }, []);

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/hrms/attendance");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setToast({ type: "error", message: data.error ?? "Unable to load attendance records." });
      setLoading(false);
      return;
    }
    const empList: EmpRef[] = data.employees ?? [];
    setRecords(data.records ?? []);
    setEmployees(empList);
    setSelectedEmp((cur) => cur || empList[0]?.id || "");
    setLogForm((f) => ({ ...f, employeeId: f.employeeId || empList[0]?.id || "" }));
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const punch = async (action: "CHECK_IN" | "CHECK_OUT") => {
    if (!selectedEmp) {
      setToast({ type: "error", message: "Please select an employee first." });
      return;
    }
    setBusy(true);
    setToast(null);
    const res = await fetch("/api/hrms/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeId: selectedEmp, workDate, action, status: "PRESENT" }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setToast({ type: "error", message: data.error ?? "Attendance action failed." });
    } else {
      setToast({
        type: "success",
        message: action === "CHECK_IN" ? "Checked in successfully." : "Checked out and hours calculated.",
      });
      load();
    }
  };

  const submitManualLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const workedMinutes = Math.max(0, Math.round(Number(logForm.workedHours) * 60));
    const overtimeMinutes = Math.max(0, Math.round(Number(logForm.overtimeHours) * 60));
    const res = await fetch("/api/hrms/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeId: logForm.employeeId,
        workDate: logForm.workDate,
        action: "LOG",
        status: logForm.status,
        workedMinutes,
        overtimeMinutes,
        notes: logForm.notes || undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setToast({ type: "error", message: data.error ?? "Failed to save attendance entry." });
      return;
    }
    setToast({ type: "success", message: "Attendance entry saved." });
    setLogOpen(false);
    setLogForm((f) => ({ ...f, notes: "" }));
    load();
  };

  const filteredRecords = statusFilter
    ? records.filter((r) => r.status === statusFilter)
    : records;

  const presentCount = records.filter((r) => r.status === "PRESENT" || r.status === "REMOTE").length;
  const lateHalfCount = records.filter((r) => r.status === "LATE" || r.status === "HALF_DAY").length;
  const totalOtHours = (records.reduce((s, r) => s + r.overtimeMinutes, 0) / 60).toFixed(1);

  return (
    <div className="space-y-6">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
            <Clock className="h-6 w-6 text-brand-blue" />
            Attendance Management
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track daily clock-ins, check-outs, corrections, working hours, and overtime.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="/api/hrms/reports/export?type=attendance"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-brand-charcoal hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            disabled={employees.length === 0}
            onClick={() => setLogOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#10243D] px-4 text-xs font-semibold text-white hover:bg-[#17365A] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Log / Correction
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Records", value: records.length, icon: Users, accent: "text-[#087CC1]" },
          { label: "Present / Remote", value: presentCount, icon: CheckCircle2, accent: "text-emerald-600" },
          { label: "Late / Half-Day", value: lateHalfCount, icon: AlertTriangle, accent: "text-amber-600" },
          { label: "Overtime Logged", value: `${totalOtHours}h`, icon: Timer, accent: "text-[#087CC1]" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <p className="mt-2 font-heading text-2xl font-extrabold text-brand-charcoal tabular-nums">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Check-in / Check-out Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {employees.length === 0 && !loading ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs text-amber-900">
            <p>
              No active employees found in this tenant workspace. Add an employee or switch to a workspace with employees using the sidebar switcher.
            </p>
            <Link
              href="/hrms/employees"
              className="inline-flex h-8 shrink-0 items-center rounded-lg bg-[#10243D] px-3.5 text-xs font-semibold text-white hover:bg-[#17365A]"
            >
              Add Employee
            </Link>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-end gap-3">
            <div className="flex-1">
              <label htmlFor="att-employee" className="mb-1 block text-xs font-semibold text-slate-600">
                Employee
              </label>
              <select
                id="att-employee"
                value={selectedEmp}
                disabled={employees.length === 0}
                onChange={(e) => setSelectedEmp(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-[#087CC1] focus:outline-none"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.firstName} {e.lastName} ({e.employeeCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="att-date" className="mb-1 block text-xs font-semibold text-slate-600">
                Date
              </label>
              <input
                id="att-date"
                type="date"
                value={workDate}
                onChange={(e) => setWorkDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-[#087CC1] focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy || !selectedEmp}
                onClick={() => punch("CHECK_IN")}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <LogIn className="h-3.5 w-3.5" /> Check In
              </button>
              <button
                type="button"
                disabled={busy || !selectedEmp}
                onClick={() => punch("CHECK_OUT")}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#087CC1] px-5 text-xs font-semibold text-white hover:bg-[#0669A4] disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" /> Check Out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter attendance by status"
          className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium"
        >
          <option value="">All Statuses ({records.length})</option>
          {["PRESENT", "REMOTE", "LATE", "HALF_DAY", "ABSENT"].map((s) => (
            <option key={s} value={s}>{s.replace("_", " ")}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Employee</th>
                <th className="px-4 py-3.5">Check In / Out</th>
                <th className="px-4 py-3.5">Hours / OT</th>
                <th className="px-4 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-slate-500">
                    No attendance records found. Use Check In / Check Out or Log / Correction above to record attendance.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                      {formatDate(r.workDate)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-brand-charcoal">
                        {r.employee.firstName} {r.employee.lastName}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">{r.employee.employeeCode}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                      {formatUtcTime(r.checkInAt)} {" → "} {formatUtcTime(r.checkOutAt)}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-brand-charcoal whitespace-nowrap">
                      {(r.workedMinutes / 60).toFixed(1)}h
                      {r.overtimeMinutes > 0 && (
                        <span className="ml-1.5 text-amber-600">
                          (+{(r.overtimeMinutes / 60).toFixed(1)}h OT)
                        </span>
                      )}
                      {r.notes && (
                        <p className="text-[11px] font-normal text-slate-500 mt-0.5 truncate max-w-[200px]">
                          {r.notes}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Badge
                        variant={
                          r.status === "PRESENT" || r.status === "REMOTE"
                            ? "green"
                            : r.status === "LATE" || r.status === "HALF_DAY"
                              ? "amber"
                              : "red"
                        }
                      >
                        {r.status.replace("_", " ")}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Manual Log / Correction Modal */}
      <Modal open={logOpen} title="Log / Correct Attendance" onClose={() => setLogOpen(false)}>
        <form onSubmit={submitManualLog} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Employee *</label>
            <select
              required
              value={logForm.employeeId}
              onChange={(e) => setLogForm({ ...logForm, employeeId: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.firstName} {e.lastName} ({e.employeeCode})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Date *</label>
              <input
                required
                type="date"
                value={logForm.workDate}
                onChange={(e) => setLogForm({ ...logForm, workDate: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 px-3"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
              <select
                value={logForm.status}
                onChange={(e) => setLogForm({ ...logForm, status: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3"
              >
                <option value="PRESENT">Present</option>
                <option value="REMOTE">Remote</option>
                <option value="LATE">Late</option>
                <option value="HALF_DAY">Half Day</option>
                <option value="ABSENT">Absent</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Worked Hours</label>
              <input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={logForm.workedHours}
                onChange={(e) => setLogForm({ ...logForm, workedHours: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 px-3"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Overtime Hours</label>
              <input
                type="number"
                min="0"
                max="12"
                step="0.5"
                value={logForm.overtimeHours}
                onChange={(e) => setLogForm({ ...logForm, overtimeHours: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 px-3"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Note / Correction Reason</label>
            <input
              value={logForm.notes}
              onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
              placeholder="Optional note..."
              className="h-10 w-full rounded-lg border border-slate-300 px-3"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setLogOpen(false)}
              className="h-9 rounded-lg border border-slate-300 px-4 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="h-9 rounded-lg bg-[#087CC1] px-4 text-xs font-semibold text-white hover:bg-[#0669A4] disabled:opacity-50"
            >
              {busy ? "Saving..." : "Save Entry"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
