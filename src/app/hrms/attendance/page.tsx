"use client";

import * as React from "react";
import { Clock, LogIn, LogOut, Download } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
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
  employee: { id: string; firstName: string; lastName: string; employeeCode: string };
}

interface EmpRef {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
}

export default function AttendancePage() {
  const [records, setRecords] = React.useState<AttRecord[]>([]);
  const [employees, setEmployees] = React.useState<EmpRef[]>([]);
  const [selectedEmp, setSelectedEmp] = React.useState("");
  const [workDate, setWorkDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = React.useState(true);
  const [msg, setMsg] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/hrms/attendance");
    const data = await res.json().catch(() => ({}));
    setRecords(data.records ?? []);
    setEmployees(data.employees ?? []);
    if (!selectedEmp && data.employees?.[0]?.id) setSelectedEmp(data.employees[0].id);
    setLoading(false);
  }, [selectedEmp]);

  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const punch = async (action: "CHECK_IN" | "CHECK_OUT") => {
    if (!selectedEmp) return;
    setMsg("");
    const res = await fetch("/api/hrms/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeId: selectedEmp, workDate, action, status: "PRESENT" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setMsg(data.error ?? "Attendance action failed.");
    else {
      setMsg(action === "CHECK_IN" ? "Checked in successfully." : "Checked out and hours calculated.");
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
            <Clock className="h-6 w-6 text-brand-blue" />
            Attendance Management
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track daily clock-ins, check-outs, working hours, and overtime.
          </p>
        </div>
        <a
          href="/api/hrms/reports/export?type=attendance"
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-xs font-semibold text-brand-charcoal hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </a>
      </div>

      {/* Quick Check-in / Check-out Bar */}
      <div className="flex flex-col md:flex-row md:items-end gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-semibold text-slate-600">Employee</label>
          <select value={selectedEmp} onChange={(e) => setSelectedEmp(e.target.value)} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.firstName} {e.lastName} ({e.employeeCode})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">Date</label>
          <input type="date" value={workDate} onChange={(e) => setWorkDate(e.target.value)} className="h-10 rounded-lg border border-slate-300 px-3 text-sm" />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => punch("CHECK_IN")} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-5 text-xs font-semibold text-white hover:bg-emerald-700">
            <LogIn className="h-3.5 w-3.5" /> Check In
          </button>
          <button type="button" onClick={() => punch("CHECK_OUT")} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white hover:bg-brand-dark-hover">
            <LogOut className="h-3.5 w-3.5" /> Check Out
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-lg border border-sky-200 bg-brand-blue-light/60 px-4 py-2.5 text-xs font-semibold text-brand-dark">
          {msg}
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[650px] text-left text-xs sm:text-sm">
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
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 text-xs text-slate-600">{formatDate(r.workDate)}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-brand-charcoal">
                      {r.employee.firstName} {r.employee.lastName}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400">{r.employee.employeeCode}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {r.checkInAt ? new Date(r.checkInAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "—"}
                    {" → "}
                    {r.checkOutAt ? new Date(r.checkOutAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-brand-dark">
                    {(r.workedMinutes / 60).toFixed(1)}h
                    {r.overtimeMinutes > 0 && (
                      <span className="ml-1.5 text-brand-orange-accent">
                        (+{(r.overtimeMinutes / 60).toFixed(1)}h OT)
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge
                      variant={
                        r.status === "PRESENT" || r.status === "REMOTE"
                          ? "green"
                          : r.status === "LATE"
                            ? "amber"
                            : "red"
                      }
                    >
                      {r.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
