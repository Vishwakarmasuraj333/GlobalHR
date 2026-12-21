"use client";

import * as React from "react";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  X,
  Download,
  Plus,
  Clock,
  CheckCircle2,
  CalendarHeart,
  Layers,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { TableSkeleton } from "@/components/ui/Skeleton";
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

interface HolidayItem {
  id: string;
  name: string;
  date: string;
  region: string;
}
interface LeaveTypeItem {
  id: string;
  name: string;
  annualDays: number;
  isPaid: boolean;
}
interface EmpRef {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
}

export default function LeavePage() {
  const [applications, setApplications] = React.useState<LeaveApp[]>([]);
  const [leaveTypes, setLeaveTypes] = React.useState<LeaveTypeItem[]>([]);
  const [holidays, setHolidays] = React.useState<HolidayItem[]>([]);
  const [employees, setEmployees] = React.useState<EmpRef[]>([]);
  const [canManageHr, setCanManageHr] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState("");
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const [toast, setToast] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [form, setForm] = React.useState({
    employeeId: "",
    leaveTypeId: "",
    startDate: "2026-12-21",
    endDate: "2026-12-21",
    reason: "",
  });

  React.useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setForm((f) => ({ ...f, startDate: today, endDate: today }));
  }, []);

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/hrms/leave");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setToast({ type: "error", message: data.error ?? "Unable to load leave data." });
      setLoading(false);
      return;
    }
    const emps: EmpRef[] = data.employees ?? [];
    const lts: LeaveTypeItem[] = data.leaveTypes ?? [];
    setApplications(data.applications ?? []);
    setLeaveTypes(lts);
    setHolidays(data.holidays ?? []);
    setEmployees(emps);
    setCanManageHr(Boolean(data.canManageHr));
    setForm((f) => ({
      ...f,
      employeeId: f.employeeId || emps[0]?.id || "",
      leaveTypeId: f.leaveTypeId || lts[0]?.id || "",
    }));
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);
    setBusyId("submit");
    const res = await fetch("/api/hrms/leave", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);
    if (res.ok) {
      setToast({ type: "success", message: "Leave request submitted successfully." });
      setOpen(false);
      setForm((f) => ({ ...f, reason: "" }));
      load();
    } else {
      setToast({ type: "error", message: data.error ?? "Failed to submit leave request." });
    }
  };

  const review = async (id: string, status: "APPROVED" | "REJECTED") => {
    setBusyId(id);
    const res = await fetch(`/api/hrms/leave/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);
    if (res.ok) {
      setToast({ type: "success", message: `Leave request marked ${status}.` });
      load();
    } else {
      setToast({ type: "error", message: data.error ?? "Failed to review leave request." });
    }
  };

  const pendingCount = applications.filter((a) => a.status === "PENDING").length;
  const approvedCount = applications.filter((a) => a.status === "APPROVED").length;
  const filteredApps = statusFilter
    ? applications.filter((a) => a.status === statusFilter)
    : applications;

  return (
    <div className="space-y-6">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-[#087CC1]" />
            Leave &amp; Holidays
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Annual leave allocations, overlap-protected approval queue, and regional public holidays.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="/api/hrms/reports/export?type=leave"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#172B45] hover:border-[#087CC1] hover:text-[#087CC1] hover:shadow-sm transition-all duration-150"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
          <button
            type="button"
            disabled={employees.length === 0 || leaveTypes.length === 0}
            onClick={() => setOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#10243D] px-5 text-xs font-semibold text-white shadow-sm hover:bg-[#087CC1] hover:-translate-y-0.5 hover:shadow-md transition-all duration-150 disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <Plus className="h-4 w-4" /> Apply Leave
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Pending Review", value: pendingCount, icon: Clock, accent: "text-amber-600" },
          { label: "Approved Requests", value: approvedCount, icon: CheckCircle2, accent: "text-emerald-600" },
          { label: "Leave Categories", value: leaveTypes.length, icon: Layers, accent: "text-[#087CC1]" },
          { label: "Public Holidays", value: holidays.length, icon: CalendarHeart, accent: "text-[#087CC1]" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm hover:border-[#087CC1] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
            >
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

      {/* Empty Tenant Notice */}
      {!loading && employees.length === 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs text-amber-900">
          <p>
            No employees or leave policies exist in this tenant yet. Switch to a workspace with employees using the sidebar switcher or add employees first.
          </p>
          <Link
            href="/hrms/employees"
            className="inline-flex h-8 shrink-0 items-center rounded-lg bg-[#10243D] px-3.5 text-xs font-semibold text-white hover:bg-[#087CC1] transition-colors"
          >
            Add Employee
          </Link>
        </div>
      )}

      {/* Leave Categories */}
      {leaveTypes.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {leaveTypes.map((lt) => (
            <div
              key={lt.id}
              className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm hover:border-[#087CC1]/60 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-brand-charcoal truncate">{lt.name}</p>
                <Badge variant={lt.isPaid ? "green" : "slate"}>
                  {lt.isPaid ? "Paid" : "Unpaid"}
                </Badge>
              </div>
              <p className="mt-2 font-heading text-xl font-extrabold text-[#10243D] tabular-nums">
                {lt.annualDays}{" "}
                <span className="text-xs font-medium text-slate-500">days/yr</span>
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter leave requests by status"
          className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium focus:border-[#087CC1] focus:outline-none"
        >
          <option value="">All Statuses ({applications.length})</option>
          {["PENDING", "APPROVED", "REJECTED", "CANCELLED"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Main Grid: Applications Table + Public Holidays */}
      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
            <table className="w-full min-w-[580px] text-left text-xs sm:text-sm">
              <thead className="border-b border-[#E2E8F0] bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Employee</th>
                  <th className="px-4 py-3.5">Type &amp; Dates</th>
                  <th className="px-4 py-3.5">Days</th>
                  <th className="px-4 py-3.5">Status</th>
                  {canManageHr && <th className="px-4 py-3.5 text-right">Review</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApps.length === 0 ? (
                  <tr>
                    <td
                      colSpan={canManageHr ? 5 : 4}
                      className="px-4 py-12 text-center text-sm text-slate-500"
                    >
                      No leave applications match your filter. Click <strong>Apply Leave</strong> to submit a request.
                    </td>
                  </tr>
                ) : (
                  filteredApps.map((a) => (
                    <tr
                      key={a.id}
                      className="hover:bg-slate-50/70 transition-colors duration-150"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brand-charcoal">
                          {a.employee.firstName} {a.employee.lastName}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500">
                          {a.employee.employeeCode}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <p className="font-semibold text-[#087CC1]">{a.leaveType.name}</p>
                        <p className="mt-0.5 whitespace-nowrap">
                          {formatDate(a.startDate)} – {formatDate(a.endDate)}
                        </p>
                        {a.reason && (
                          <p className="mt-0.5 text-[11px] text-slate-500 truncate max-w-[220px]">
                            {a.reason}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 font-bold tabular-nums">{a.days}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            a.status === "APPROVED"
                              ? "green"
                              : a.status === "REJECTED"
                                ? "red"
                                : "amber"
                          }
                        >
                          {a.status}
                        </Badge>
                      </td>
                      {canManageHr && (
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {a.status === "PENDING" ? (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                disabled={busyId === a.id}
                                onClick={() => review(a.id, "APPROVED")}
                                title="Approve leave request"
                                aria-label="Approve leave"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-105 transition-all disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={busyId === a.id}
                                onClick={() => review(a.id, "REJECTED")}
                                title="Reject leave request"
                                aria-label="Reject leave"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white hover:bg-red-700 hover:scale-105 transition-all disabled:opacity-50"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400">Reviewed</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Public Holiday Calendar */}
          <div className="lg:col-span-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-heading text-base font-bold text-brand-charcoal flex items-center gap-2">
                <CalendarHeart className="h-4 w-4 text-[#087CC1]" />
                Public Holiday Calendar
              </h2>
              <Badge variant="blue">{holidays.length}</Badge>
            </div>
            <ul className="divide-y divide-slate-100 text-xs sm:text-sm">
              {holidays.length === 0 ? (
                <li className="py-8 text-center text-xs text-slate-500">
                  No holidays configured for this tenant yet.
                </li>
              ) : (
                holidays.map((h) => (
                  <li
                    key={h.id}
                    className="flex items-center justify-between gap-2 py-3 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-brand-charcoal truncate">{h.name}</p>
                      <p className="text-[11px] text-slate-500">{h.region}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#087CC1] whitespace-nowrap">
                      {formatDate(h.date)}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Apply Leave Modal */}
      <Modal open={open} title="Apply for Leave" onClose={() => setOpen(false)}>
        <form onSubmit={submitLeave} className="space-y-3.5 text-sm">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Employee *</label>
            <select
              required
              value={form.employeeId}
              onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 focus:border-[#087CC1] focus:outline-none"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.firstName} {e.lastName} ({e.employeeCode})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Leave Type *</label>
            <select
              required
              value={form.leaveTypeId}
              onChange={(e) => setForm({ ...form, leaveTypeId: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 focus:border-[#087CC1] focus:outline-none"
            >
              {leaveTypes.map((lt) => (
                <option key={lt.id} value={lt.id}>
                  {lt.name} ({lt.annualDays} days/yr)
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Start Date *</label>
              <input
                required
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 px-3 focus:border-[#087CC1] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">End Date *</label>
              <input
                required
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-300 px-3 focus:border-[#087CC1] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Reason</label>
            <textarea
              rows={3}
              placeholder="Reason (optional)"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-[#087CC1] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-9 rounded-lg border border-slate-300 px-4 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busyId === "submit"}
              className="h-9 rounded-lg bg-[#087CC1] px-5 text-xs font-semibold text-white hover:bg-[#0669A4] transition-colors disabled:opacity-50"
            >
              {busyId === "submit" ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
