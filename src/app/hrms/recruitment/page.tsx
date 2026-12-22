"use client";

import * as React from "react";
import { Briefcase, Plus, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

interface Vacancy {
  id: string;
  title: string;
  location: string;
  status: string;
  department: { name: string } | null;
  _count: { candidates: number };
}

interface Candidate {
  id: string;
  fullName: string;
  email: string;
  stage: string;
  vacancy: { id: string; title: string };
}

const STAGES = ["APPLIED", "SCREENING", "INTERVIEW", "OFFER", "HIRED", "REJECTED"] as const;

export default function RecruitmentPage() {
  const [vacancies, setVacancies] = React.useState<Vacancy[]>([]);
  const [candidates, setCandidates] = React.useState<Candidate[]>([]);
  const [canManageHr, setCanManageHr] = React.useState(false);
  const [vacOpen, setVacOpen] = React.useState(false);
  const [candOpen, setCandOpen] = React.useState(false);
  const [vacForm, setVacForm] = React.useState({ title: "", location: "London / Hybrid", description: "" });
  const [candForm, setCandForm] = React.useState({ vacancyId: "", fullName: "", email: "", phone: "" });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/hrms/recruitment");
    const data = await res.json().catch(() => ({}));
    setVacancies(data.vacancies ?? []);
    setCandidates(data.candidates ?? []);
    setCanManageHr(Boolean(data.canManageHr));
    if (!candForm.vacancyId && data.vacancies?.[0]?.id) {
      setCandForm((f) => ({ ...f, vacancyId: data.vacancies[0].id }));
    }
  }, [candForm.vacancyId]);

  React.useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/hrms/recruitment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(vacForm),
    });
    if (res.ok) {
      setVacOpen(false);
      setVacForm({ title: "", location: "London / Hybrid", description: "" });
      load();
    }
  };

  const addCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/hrms/recruitment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "CANDIDATE", ...candForm }),
    });
    if (res.ok) {
      setCandOpen(false);
      setCandForm((f) => ({ ...f, fullName: "", email: "", phone: "" }));
      load();
    }
  };

  const updateStage = async (id: string, stage: string) => {
    const res = await fetch(`/api/hrms/recruitment/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    if (res.ok) load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-brand-blue" />
            Recruitment &amp; ATS
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Track job vacancies, candidate applications, and hiring stages.
          </p>
        </div>
        {canManageHr && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setCandOpen(true)} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-brand-dark px-4 text-xs font-semibold text-brand-dark hover:bg-slate-50">
              <UserPlus className="h-4 w-4" /> Add Candidate
            </button>
            <button type="button" onClick={() => setVacOpen(true)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">
              <Plus className="h-4 w-4" /> Post Vacancy
            </button>
          </div>
        )}
      </div>

      {/* Vacancies */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {vacancies.length === 0 ? (
          <div className="md:col-span-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
            No job vacancies posted yet.
          </div>
        ) : (
          vacancies.map((v) => (
          <div key={v.id} className="card-elevate rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-heading text-base font-bold text-brand-charcoal">{v.title}</h2>
              <Badge variant={v.status === "OPEN" ? "green" : "slate"}>{v.status}</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {v.location} {v.department ? `· ${v.department.name}` : ""}
            </p>
            <p className="mt-3 text-xs font-semibold text-brand-dark">
              {v._count.candidates} candidate(s)
            </p>
          </div>
          ))
        )}
      </div>

      {/* Candidates Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3.5">Candidate</th>
              <th className="px-4 py-3.5">Vacancy</th>
              <th className="px-4 py-3.5">Stage</th>
              {canManageHr && <th className="px-4 py-3.5 text-right">Move Stage</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {candidates.length === 0 ? (
              <tr>
                <td colSpan={canManageHr ? 4 : 3} className="px-4 py-10 text-center text-xs text-slate-500">
                  No candidates have applied yet.
                </td>
              </tr>
            ) : (
              candidates.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <p className="font-semibold text-brand-charcoal">{c.fullName}</p>
                  <p className="text-xs text-slate-500">{c.email}</p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{c.vacancy.title}</td>
                <td className="px-4 py-3">
                  <Badge variant={c.stage === "HIRED" ? "green" : c.stage === "REJECTED" ? "red" : "blue"}>
                    {c.stage}
                  </Badge>
                </td>
                {canManageHr && (
                  <td className="px-4 py-3 text-right">
                    <select
                      aria-label={`Update stage for ${c.fullName}`}
                      value={c.stage}
                      onChange={(e) => updateStage(c.id, e.target.value)}
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </td>
                )}
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal open={vacOpen} title="Post Job Vacancy" onClose={() => setVacOpen(false)}>
        <form onSubmit={addVacancy} className="space-y-3 text-sm">
          <input required placeholder="Job title *" value={vacForm.title} onChange={(e) => setVacForm({ ...vacForm, title: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <input required placeholder="Location" value={vacForm.location} onChange={(e) => setVacForm({ ...vacForm, location: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <textarea rows={3} placeholder="Description" value={vacForm.description} onChange={(e) => setVacForm({ ...vacForm, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setVacOpen(false)} className="h-10 rounded-full border border-slate-300 px-5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="h-10 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">Create</button>
          </div>
        </form>
      </Modal>

      <Modal open={candOpen} title="Add Candidate" onClose={() => setCandOpen(false)}>
        <form onSubmit={addCandidate} className="space-y-3 text-sm">
          <select required value={candForm.vacancyId} onChange={(e) => setCandForm({ ...candForm, vacancyId: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3">
            {vacancies.map((v) => <option key={v.id} value={v.id}>{v.title}</option>)}
          </select>
          <input required placeholder="Full name *" value={candForm.fullName} onChange={(e) => setCandForm({ ...candForm, fullName: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <input required type="email" placeholder="Email *" value={candForm.email} onChange={(e) => setCandForm({ ...candForm, email: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <input placeholder="Phone" value={candForm.phone} onChange={(e) => setCandForm({ ...candForm, phone: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCandOpen(false)} className="h-10 rounded-full border border-slate-300 px-5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="h-10 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">Add Candidate</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
