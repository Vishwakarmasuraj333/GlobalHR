"use client";

import * as React from "react";
import { LifeBuoy, Plus, Send } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatDate } from "@/lib/utils";

interface Reply {
  id: string;
  message: string;
  isInternal: boolean;
  createdAt: string;
  author: { name: string; email: string };
}

interface Ticket {
  id: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  createdAt: string;
  createdBy: { name: string; email: string };
  replies: Reply[];
}

export default function SupportTicketsPage() {
  const [tickets, setTickets] = React.useState<Ticket[]>([]);
  const [isStaff, setIsStaff] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [replyDraft, setReplyDraft] = React.useState<Record<string, string>>({});
  const [form, setForm] = React.useState({ subject: "", description: "", priority: "MEDIUM" });

  const load = React.useCallback(async () => {
    const res = await fetch("/api/hrms/tickets");
    const data = await res.json().catch(() => ({}));
    setTickets(data.tickets ?? []);
    setIsStaff(Boolean(data.isStaff));
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/hrms/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setOpen(false);
      setForm({ subject: "", description: "", priority: "MEDIUM" });
      load();
    }
  };

  const replyTicket = async (id: string, status?: string) => {
    const msg = replyDraft[id]?.trim();
    if (!msg && !status) return;
    const res = await fetch(`/api/hrms/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(msg ? { replyMessage: msg } : {}),
        ...(status ? { status } : {}),
      }),
    });
    if (res.ok) {
      setReplyDraft((prev) => ({ ...prev, [id]: "" }));
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-charcoal flex items-center gap-2">
            <LifeBuoy className="h-6 w-6 text-brand-blue" />
            Support Desk &amp; Tickets
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Raise support tickets, track priorities, and exchange replies with Global HR specialists.
          </p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">
          <Plus className="h-4 w-4" /> New Ticket
        </button>
      </div>

      <div className="space-y-4">
        {tickets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
            No support tickets yet. Create a ticket whenever your team needs help.
          </div>
        ) : (
          tickets.map((t) => (
          <div key={t.id} className="card-elevate rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-base font-bold text-brand-charcoal">{t.subject}</h2>
                <p className="text-xs text-slate-500">
                  By {t.createdBy.name} · {formatDate(t.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={t.priority === "URGENT" || t.priority === "HIGH" ? "red" : "amber"}>
                  {t.priority}
                </Badge>
                <Badge variant={t.status === "RESOLVED" || t.status === "CLOSED" ? "green" : "blue"}>
                  {t.status}
                </Badge>
                {isStaff && t.status !== "RESOLVED" && (
                  <button type="button" onClick={() => replyTicket(t.id, "RESOLVED")} className="rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                    Resolve
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{t.description}</p>

            {t.replies.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-3">
                {t.replies.map((r) => (
                  <div key={r.id} className={`rounded-lg px-3.5 py-2.5 text-xs ${r.isInternal ? "bg-amber-50 border border-amber-200" : "bg-slate-50"}`}>
                    <p className="font-semibold text-brand-charcoal">
                      {r.author.name} {r.isInternal ? "(Internal)" : ""}
                    </p>
                    <p className="mt-0.5 text-slate-600">{r.message}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <input
                placeholder="Write a reply..."
                value={replyDraft[t.id] ?? ""}
                onChange={(e) => setReplyDraft((prev) => ({ ...prev, [t.id]: e.target.value }))}
                className="h-9 flex-1 min-w-0 rounded-lg border border-slate-300 px-3 text-xs focus:border-brand-blue focus:outline-none"
              />
              <button type="button" onClick={() => replyTicket(t.id)} className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-lg bg-brand-blue px-3.5 text-xs font-semibold text-white hover:bg-brand-blue-hover">
                <Send className="h-3.5 w-3.5" /> Reply
              </button>
            </div>
          </div>
          ))
        )}
      </div>

      <Modal open={open} title="Create Support Ticket" onClose={() => setOpen(false)}>
        <form onSubmit={createTicket} className="space-y-3 text-sm">
          <input required placeholder="Subject *" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3" />
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3">
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
          <textarea required rows={4} placeholder="Describe your issue (min 10 chars)..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-full border border-slate-300 px-5 text-xs font-semibold">Cancel</button>
            <button type="submit" className="h-10 rounded-full bg-brand-dark px-5 text-xs font-semibold text-white">Submit Ticket</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
