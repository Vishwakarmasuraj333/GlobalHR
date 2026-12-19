"use client";

import * as React from "react";
import { Plus, Search, Download, Archive, Users, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatDate, formatPriceCents } from "@/lib/utils";

interface EmployeeRow {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  employmentType: string;
  status: string;
  joiningDate: string;
  baseSalaryCents: number | null;
  currency: string;
  department: { id: string; name: string } | null;
  designation: { id: string; title: string } | null;
}

interface RefItem {
  id: string;
  name?: string;
  title?: string;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = React.useState<EmployeeRow[]>([]);
  const [departments, setDepartments] = React.useState<RefItem[]>([]);
  const [designations, setDesignations] = React.useState<RefItem[]>([]);
  const [canViewSalary, setCanViewSalary] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [error, setError] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingEmp, setEditingEmp] = React.useState<EmployeeRow | null>(null);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    departmentId: "",
    designationId: "",
    joiningDate: new Date().toISOString().slice(0, 10),
    employmentType: "FULL_TIME",
    status: "ACTIVE",
    baseSalaryGbp: "",
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (status) params.set("status", status);
    const res = await fetch(`/api/hrms/employees?${params.toString()}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Unable to load employees.");
      setLoading(false);
      return;
    }
    setEmployees(data.employees ?? []);
    setDepartments(data.departments ?? []);
    setDesignations(data.designations ?? []);
    setCanViewSalary(Boolean(data.canViewSalary));
    setLoading(false);
  }, [q, status]);

  React.useEffect(() => {
    const t = window.setTimeout(load, 180);
    return () => window.clearTimeout(t);
  }, [load]);

  const openCreateModal = () => {
    setEditingEmp(null);
    setForm({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      departmentId: "",
      designationId: "",
      joiningDate: new Date().toISOString().slice(0, 10),
      employmentType: "FULL_TIME",
      status: "ACTIVE",
      baseSalaryGbp: "",
    });
    setModalOpen(true);
  };

  const openEditModal = (emp: EmployeeRow) => {
    setEditingEmp(emp);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      phone: emp.phone ?? "",
      departmentId: emp.department?.id ?? "",
      designationId: emp.designation?.id ?? "",
      joiningDate: emp.joiningDate.slice(0, 10),
      employmentType: emp.employmentType,
      status: emp.status,
      baseSalaryGbp: emp.baseSalaryCents !== null ? String(emp.baseSalaryCents / 100) : "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const salaryNum = Number(form.baseSalaryGbp);
    const isEdit = Boolean(editingEmp);
    const res = await fetch(
      isEdit ? `/api/hrms/employees/${editingEmp!.id}` : "/api/hrms/employees",
      {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone || undefined,
          departmentId: form.departmentId || "",
          designationId: form.designationId || "",
          joiningDate: form.joiningDate,
          employmentType: form.employmentType,
          status: form.status,
          baseSalaryCents:
            canViewSalary && form.baseSalaryGbp && Number.isFinite(salaryNum)
              ? Math.round(salaryNum * 100)
              : null,
          currency: "GBP",
        }),
      }
    );
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error ?? `Failed to ${isEdit ? "update" : "create"} employee.`);
      return;
    }
    setModalOpen(false);
    setEditingEmp(null);
    load();
  };

  const archiveEmployee = async (id: string) => {
    const res = await fetch(`/api/hrms/employees/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not archive employee.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
            <Users className="h-6 w-6 text-brand-blue" />
            Employee Directory
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Manage profiles, departments, employment status, and restricted salary records.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href="/api/hrms/reports/export?type=employees"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-xs font-semibold text-brand-charcoal hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white hover:bg-brand-dark-hover"
          >
            <Plus className="h-4 w-4" />
            Add Employee
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, email, or employee code..."
            className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-brand-blue focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="PROBATION">Probation</option>
          <option value="ON_LEAVE">On Leave</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3.5">Code</th>
                <th className="px-4 py-3.5">Employee</th>
                <th className="px-4 py-3.5">Department / Role</th>
                <th className="px-4 py-3.5">Joined</th>
                {canViewSalary && <th className="px-4 py-3.5">Base Salary</th>}
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={canViewSalary ? 7 : 6} className="px-4 py-10 text-center text-slate-500">
                    No employees found matching your criteria.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs text-brand-dark">
                      {emp.employeeCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-brand-charcoal">
                        {emp.firstName} {emp.lastName}
                      </p>
                      <p className="text-xs text-slate-500">{emp.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="font-medium text-brand-charcoal">
                        {emp.department?.name ?? "Unassigned"}
                      </p>
                      <p>{emp.designation?.title ?? emp.employmentType.replace("_", " ")}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {formatDate(emp.joiningDate)}
                    </td>
                    {canViewSalary && (
                      <td className="px-4 py-3 text-xs font-semibold text-brand-dark">
                        {emp.baseSalaryCents !== null
                          ? formatPriceCents(emp.baseSalaryCents, emp.currency)
                          : "—"}
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          emp.status === "ACTIVE"
                            ? "green"
                            : emp.status === "ARCHIVED"
                              ? "slate"
                              : "amber"
                        }
                      >
                        {emp.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(emp)}
                        title="Edit employee"
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      {emp.status !== "ARCHIVED" && (
                        <button
                          type="button"
                          onClick={() => archiveEmployee(emp.id)}
                          title="Archive employee"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        >
                          <Archive className="h-3.5 w-3.5" />
                          Archive
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} title={editingEmp ? "Edit Employee" : "Add New Employee"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-3.5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="First name *" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
            <input required placeholder="Last name *" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required type="email" placeholder="Work email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="h-10 rounded-lg border border-slate-300 bg-white px-3">
              <option value="">Select Department</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={form.designationId} onChange={(e) => setForm({ ...form, designationId: e.target.value })} className="h-10 rounded-lg border border-slate-300 bg-white px-3">
              <option value="">Select Designation</option>
              {designations.map((ds) => <option key={ds.id} value={ds.id}>{ds.title}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required type="date" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} className="h-10 rounded-lg border border-slate-300 px-3" />
            <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className="h-10 rounded-lg border border-slate-300 bg-white px-3">
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERN">Intern</option>
            </select>
          </div>
          {editingEmp && (
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} aria-label="Employment status" className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3">
              <option value="ACTIVE">Active</option>
              <option value="PROBATION">Probation</option>
              <option value="ON_LEAVE">On Leave</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          )}
          {canViewSalary && (
            <input type="number" min="0" step="0.01" placeholder="Monthly Base Salary (GBP, optional)" value={form.baseSalaryGbp} onChange={(e) => setForm({ ...form, baseSalaryGbp: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-10 rounded-full border border-slate-300 px-5 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="h-10 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white hover:bg-brand-dark-hover disabled:opacity-60">
              {saving ? "Saving..." : editingEmp ? "Save Changes" : "Create Employee"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
