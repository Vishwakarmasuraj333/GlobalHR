"use client";

import * as React from "react";
import { CalendarDays, Check, X, Download, Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatDate } from "@/lib/utils";

interface LeaveApp {
  id: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string | null;
  status: string;
  employee: { id: string; firstName: string; lastName: string; employeeCode: string };
  leaveType: { id: string; name: string; isPaid: boolean; annualDays: number };
}

interface HolidayItem { id: string; name: string; date: string; region: string }
interface LeaveTypeItem { id: string; name: string; annualDays: number; isPaid: boolean }
interface EmpRef { id: string; firstName: string; lastName: string; employeeCode: string }

export default function LeavePage() {
  const [applications, setApplications] = React.useState<LeaveApp[]>([]);
  const [leaveTypes, setLeaveTypes] = React.useState<LeaveTypeItem[]>([]);
  const [holidays, setHolidays] = React.useState<HolidayItem[]>([]);
  const [employees, setEmployees] = React.useState<EmpRef[]>([]);
  const [canManageHr, setCanManageHr] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    employeeId: "",
    leaveTypeId: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    reason: "",
  });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/hrms/leave");
    const data = await res.json().catch(() => ({}));
    setApplications(data.applications ?? []);
    setLeaveTypes(data.leaveTypes ?? []);
    setHolidays(data.holidays ?? []);
    setEmployees(data.employees ?? []);
    setCanManageHr(Boolean(data.canManageHr));
    if (!form.employeeId && data.employees?.[0]?.id) {
      setForm((f) => ({
        ...f,
        employeeId: data.employees[0].id,
        leaveTypeId: data.leaveTypes?.[0]?.id ?? "",
      }));
    }
  }, [form.employeeId]);

  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/hrms/leave", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setOpen(false);
      load();
    }
  };

  const review = async (id: string, status: "APPROVED" | "REJECTED") => {
    const res = await fetch(`/api/hrms/leave/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-brand-blue" />
            Leave &amp; Holidays
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Annual leave allocations, approval queue, and regional public holidays.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a href="/api/hrms/reports/export?type=leave" className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-xs font-semibold hover:bg-slate-50">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
          <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white hover:bg-brand-dark-hover">
            <Plus className="h-4 w-4" /> Apply Leave
          </button>
        </div>
      </div>

      {/* Leave Categories */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {leaveTypes.map((lt) => (
          <div key={lt.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-bold text-brand-charcoal">{lt.name}</p>
            <p className="mt-1 font-heading text-xl font-extrabold text-brand-dark">
              {lt.annualDays} <span className="text-xs font-medium text-slate-500">days/yr</span>
            </p>
            <span className="mt-1 inline-block text-[10px] font-semibold text-slate-500">
              {lt.isPaid ? "Paid Leave" : "Unpaid Leave"}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[560px] text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3.5">Employee</th>
                <th className="px-4 py-3.5">Type &amp; Dates</th>
                <th className="px-4 py-3.5">Days</th>
                <th className="px-4 py-3.5">Status</th>
                {canManageHr && <th className="px-4 py-3.5 text-right">Review</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-brand-charcoal">
                    {a.employee.firstName} {a.employee.lastName}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p className="font-semibold text-brand-dark">{a.leaveType.name}</p>
                    <p>{formatDate(a.startDate)} – {formatDate(a.endDate)}</p>
                  </td>
                  <td className="px-4 py-3 font-bold">{a.days}</td>
                  <td className="px-4 py-3">
                    <Badge variant={a.status === "APPROVED" ? "green" : a.status === "REJECTED" ? "red" : "amber"}>
                      {a.status}
                    </Badge>
                  </td>
                  {canManageHr && (
                    <td className="px-4 py-3 text-right">
                      {a.status === "PENDING" && (
                        <div className="inline-flex gap-1.5">
                          <button type="button" onClick={() => review(a.id, "APPROVED")} aria-label="Approve leave" className="rounded bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"><Check className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => review(a.id, "REJECTED")} aria-label="Reject leave" className="rounded bg-red-600 p-1.5 text-white hover:bg-red-700"><X className="h-3.5 w-3.5" /></button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Holidays */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-heading text-base font-bold text-brand-charcoal mb-3">
            Public Holiday Calendar
          </h2>
          <ul className="divide-y divide-slate-100 text-xs sm:text-sm">
            {holidays.map((h) => (
              <li key={h.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-semibold text-brand-charcoal">{h.name}</p>
                  <p className="text-[11px] text-slate-500">{h.region}</p>
                </div>
                <span className="rounded-full bg-brand-blue-light px-2.5 py-0.5 text-[11px] font-semibold text-brand-dark">
                  {formatDate(h.date)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Modal open={open} title="Apply for Leave" onClose={() => setOpen(false)}>
        <form onSubmit={submitLeave} className="space-y-3.5 text-sm">
          <select required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3">
            {employees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
          </select>
          <select required value={form.leaveTypeId} onChange={(e) => setForm({ ...form, leaveTypeId: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3">
            {leaveTypes.map((lt) => <option key={lt.id} value={lt.id}>{lt.name}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
            <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
          </div>
          <textarea rows={3} placeholder="Reason (optional)" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-full border border-slate-300 px-5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="h-10 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">Submit Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
