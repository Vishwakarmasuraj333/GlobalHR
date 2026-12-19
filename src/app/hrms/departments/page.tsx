"use client";

import * as React from "react";
import { Building2, Plus, Pencil, Trash2, Briefcase } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { TableSkeleton } from "@/components/ui/Skeleton";

interface DepartmentRow {
  id: string;
  name: string;
  code: string | null;
  description: string | null;
  _count: { employees: number; vacancies: number };
}

interface DesignationRow {
  id: string;
  title: string;
  level: string | null;
  _count: { employees: number };
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = React.useState<DepartmentRow[]>([]);
  const [designations, setDesignations] = React.useState<DesignationRow[]>([]);
  const [canManageHr, setCanManageHr] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [toast, setToast] = React.useState<{ type: "success" | "error"; message: string } | null>(null);

  const [deptModal, setDeptModal] = React.useState(false);
  const [editingDept, setEditingDept] = React.useState<DepartmentRow | null>(null);
  const [deptForm, setDeptForm] = React.useState({ name: "", code: "", description: "" });

  const [desigModal, setDesigModal] = React.useState(false);
  const [editingDesig, setEditingDesig] = React.useState<DesignationRow | null>(null);
  const [desigForm, setDesigForm] = React.useState({ title: "", level: "" });

  const load = React.useCallback(async () => {
    setLoading(true);
    const [dRes, gRes] = await Promise.all([
      fetch("/api/hrms/departments"),
      fetch("/api/hrms/designations"),
    ]);
    const dJson = await dRes.json().catch(() => ({}));
    const gJson = await gRes.json().catch(() => ({}));
    setDepartments(dJson.departments ?? []);
    setDesignations(gJson.designations ?? []);
    setCanManageHr(Boolean(dJson.canManageHr || gJson.canManageHr));
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function saveDept(e: React.FormEvent) {
    e.preventDefault();
    const url = editingDept ? `/api/hrms/departments/${editingDept.id}` : "/api/hrms/departments";
    const res = await fetch(url, {
      method: editingDept ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: deptForm.name,
        code: deptForm.code || (editingDept ? null : undefined),
        description: deptForm.description || (editingDept ? null : undefined),
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setToast({ type: "error", message: json.error ?? "Failed to save department." });
      return;
    }
    setToast({ type: "success", message: editingDept ? "Department updated." : "Department created." });
    setDeptModal(false);
    load();
  }

  async function deleteDept(id: string) {
    const res = await fetch(`/api/hrms/departments/${id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setToast({ type: "error", message: json.error ?? "Cannot delete department." });
      return;
    }
    setToast({ type: "success", message: "Department deleted." });
    load();
  }

  async function saveDesig(e: React.FormEvent) {
    e.preventDefault();
    const url = editingDesig ? `/api/hrms/designations/${editingDesig.id}` : "/api/hrms/designations";
    const res = await fetch(url, {
      method: editingDesig ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: desigForm.title,
        level: desigForm.level || (editingDesig ? null : undefined),
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setToast({ type: "error", message: json.error ?? "Failed to save designation." });
      return;
    }
    setToast({ type: "success", message: editingDesig ? "Designation updated." : "Designation created." });
    setDesigModal(false);
    load();
  }

  async function deleteDesig(id: string) {
    const res = await fetch(`/api/hrms/designations/${id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setToast({ type: "error", message: json.error ?? "Cannot delete designation." });
      return;
    }
    setToast({ type: "success", message: "Designation deleted." });
    load();
  }

  return (
    <div className="space-y-8">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <div>
        <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
          <Building2 className="h-6 w-6 text-brand-blue" />
          Departments &amp; Designations
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Organise teams and job titles. Records referenced by employees or vacancies are protected from deletion.
        </p>
      </div>

      {loading ? (
        <TableSkeleton rows={4} columns={4} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Departments Card */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="font-heading text-base font-bold text-brand-charcoal flex items-center gap-2">
                <Building2 className="h-4 w-4 text-brand-blue" />
                Departments ({departments.length})
              </h2>
              {canManageHr && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingDept(null);
                    setDeptForm({ name: "", code: "", description: "" });
                    setDeptModal(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-dark px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark-hover"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              )}
            </div>
            <div className="divide-y divide-slate-100">
              {departments.length === 0 ? (
                <p className="px-5 py-8 text-center text-xs text-slate-500">No departments yet.</p>
              ) : (
                departments.map((d) => (
                  <div key={d.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-brand-charcoal">
                        {d.name}{" "}
                        {d.code && <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">{d.code}</span>}
                      </p>
                      <p className="text-slate-500 truncate mt-0.5">
                        {d._count.employees} employee(s) · {d._count.vacancies} vacancy(s)
                      </p>
                    </div>
                    {canManageHr && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDept(d);
                            setDeptForm({ name: d.name, code: d.code ?? "", description: d.description ?? "" });
                            setDeptModal(true);
                          }}
                          className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                          aria-label={`Edit ${d.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDept(d.id)}
                          className="rounded border border-slate-200 p-1.5 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                          aria-label={`Delete ${d.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Designations Card */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="font-heading text-base font-bold text-brand-charcoal flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-brand-blue" />
                Designations ({designations.length})
              </h2>
              {canManageHr && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingDesig(null);
                    setDesigForm({ title: "", level: "" });
                    setDesigModal(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-dark px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark-hover"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              )}
            </div>
            <div className="divide-y divide-slate-100">
              {designations.length === 0 ? (
                <p className="px-5 py-8 text-center text-xs text-slate-500">No designations yet.</p>
              ) : (
                designations.map((g) => (
                  <div key={g.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-brand-charcoal">
                        {g.title}{" "}
                        {g.level && <span className="ml-1 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">{g.level}</span>}
                      </p>
                      <p className="text-slate-500 mt-0.5">{g._count.employees} employee(s)</p>
                    </div>
                    {canManageHr && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDesig(g);
                            setDesigForm({ title: g.title, level: g.level ?? "" });
                            setDesigModal(true);
                          }}
                          className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                          aria-label={`Edit ${g.title}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDesig(g.id)}
                          className="rounded border border-slate-200 p-1.5 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                          aria-label={`Delete ${g.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      <Modal open={deptModal} title={editingDept ? "Edit Department" : "New Department"} onClose={() => setDeptModal(false)}>
        <form onSubmit={saveDept} className="space-y-3.5 text-sm">
          <input required placeholder="Department name *" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <input placeholder="Code (e.g. ENG)" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <textarea placeholder="Description (optional)" rows={3} value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} className="w-full rounded-lg border border-slate-300 p-3" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeptModal(false)} className="h-10 rounded-full border border-slate-300 px-5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="h-10 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">Save</button>
          </div>
        </form>
      </Modal>

      <Modal open={desigModal} title={editingDesig ? "Edit Designation" : "New Designation"} onClose={() => setDesigModal(false)}>
        <form onSubmit={saveDesig} className="space-y-3.5 text-sm">
          <input required placeholder="Job title *" value={desigForm.title} onChange={(e) => setDesigForm({ ...desigForm, title: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <input placeholder="Level (e.g. Senior, Lead, L4)" value={desigForm.level} onChange={(e) => setDesigForm({ ...desigForm, level: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDesigModal(false)} className="h-10 rounded-full border border-slate-300 px-5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="h-10 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
