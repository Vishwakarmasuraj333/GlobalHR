"use client";

import * as React from "react";
import { Award, Plus, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

interface ReviewRow {
  id: string;
  cycle: string;
  goals: string | null;
  selfAssessment: string | null;
  managerNote: string | null;
  rating: number | null;
  status: string;
  employee: { id: string; firstName: string; lastName: string; employeeCode: string };
}

interface EmpRef { id: string; firstName: string; lastName: string; employeeCode: string }

export default function PerformancePage() {
  const [reviews, setReviews] = React.useState<ReviewRow[]>([]);
  const [employees, setEmployees] = React.useState<EmpRef[]>([]);
  const [canManageHr, setCanManageHr] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    employeeId: "",
    cycle: "FY 2026 H2",
    goals: "",
    managerNote: "",
    rating: "4",
    status: "COMPLETED",
  });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/hrms/performance");
    const data = await res.json().catch(() => ({}));
    setReviews(data.reviews ?? []);
    setEmployees(data.employees ?? []);
    setCanManageHr(Boolean(data.canManageHr));
    if (!form.employeeId && data.employees?.[0]?.id) {
      setForm((f) => ({ ...f, employeeId: data.employees[0].id }));
    }
  }, [form.employeeId]);

  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/hrms/performance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeId: form.employeeId,
        cycle: form.cycle,
        goals: form.goals || undefined,
        managerNote: form.managerNote || undefined,
        rating: form.rating ? Number(form.rating) : null,
        status: form.status,
      }),
    });
    if (res.ok) {
      setOpen(false);
      setForm((f) => ({ ...f, goals: "", managerNote: "" }));
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
            <Award className="h-6 w-6 text-brand-blue" />
            Performance Management
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track employee goals, KPIs, appraisals, and manager feedback.
          </p>
        </div>
        {canManageHr && (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">
            <Plus className="h-4 w-4" /> New Review
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reviews.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
            No performance reviews recorded yet. Create a review cycle to track employee goals and feedback.
          </div>
        ) : (
          reviews.map((r) => (
          <div key={r.id} className="card-elevate rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-base font-bold text-brand-charcoal">
                  {r.employee.firstName} {r.employee.lastName}
                </h2>
                <p className="text-xs text-slate-500">{r.cycle} · {r.employee.employeeCode}</p>
              </div>
              <Badge variant={r.status === "COMPLETED" ? "green" : "amber"}>{r.status}</Badge>
            </div>
            {r.rating && (
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < (r.rating ?? 0) ? "text-brand-orange fill-brand-orange" : "text-slate-200"}`}
                  />
                ))}
                <span className="ml-1.5 text-xs font-bold text-brand-dark">{r.rating}/5</span>
              </div>
            )}
            {r.goals && <p className="text-xs text-slate-700"><strong>Goals:</strong> {r.goals}</p>}
            {r.managerNote && <p className="text-xs text-slate-600"><strong>Feedback:</strong> {r.managerNote}</p>}
          </div>
          ))
        )}
      </div>

      <Modal open={open} title="Create Performance Review" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-3 text-sm">
          <select required value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3">
            {employees.map((e) => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
          </select>
          <input required placeholder="Review cycle (e.g. FY 2026 H2)" value={form.cycle} onChange={(e) => setForm({ ...form, cycle: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <textarea rows={2} placeholder="Goals & KPIs" value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <textarea rows={2} placeholder="Manager feedback" value={form.managerNote} onChange={(e) => setForm({ ...form, managerNote: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className="h-10 rounded-lg border border-slate-300 bg-white px-3">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
            </select>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="h-10 rounded-lg border border-slate-300 bg-white px-3">
              <option value="DRAFT">Draft</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-full border border-slate-300 px-5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="h-10 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">Save Review</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
