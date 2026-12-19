"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Building2,
  CalendarClock,
  CreditCard,
  Mail,
  Handshake,
  ShieldCheck,
  Activity,
  CheckCircle2,
  XCircle,
  PlusCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Toast } from "@/components/ui/Toast";
import { cn, formatDate, formatDateTime, formatPriceCents } from "@/lib/utils";

type TabId =
  | "overview"
  | "users"
  | "organizations"
  | "trials"
  | "plans"
  | "ecosystem"
  | "contacts"
  | "audit";

export interface AdminConsoleData {
  metrics: {
    totalUsers: number;
    totalOrganizations: number;
    totalTrials: number;
    activeTrials: number;
    expiredTrials: number;
    activeSubscriptions: number;
    totalVendors: number;
    totalSupport: number;
    totalPartners: number;
    newContacts: number;
  };
  users: Array<{
    id: string;
    name: string;
    email: string;
    status: string;
    roleSlug: string;
    roleName: string;
    createdAt: string;
    lastLoginAt: string | null;
  }>;
  organizations: Array<{
    id: string;
    name: string;
    slug: string;
    status: string;
    membersCount: number;
    createdAt: string;
  }>;
  trials: Array<{
    id: string;
    contactName: string;
    contactEmail: string;
    companyName: string;
    sourceForm: string;
    status: string;
    startedAt: string;
    expiresAt: string;
  }>;
  plans: Array<{
    id: string;
    slug: string;
    name: string;
    monthlyPriceCents: number | null;
    yearlyPriceCents: number | null;
    currency: string;
    isCustomPricing: boolean;
    isTrialPlan: boolean;
    trialDurationDays: number;
    isActive: boolean;
  }>;
  vendors: Array<{
    id: string;
    companyName: string;
    category: string | null;
    status: string;
    userEmail: string;
    createdAt: string;
  }>;
  supportAccounts: Array<{
    id: string;
    companyName: string | null;
    specialty: string | null;
    status: string;
    userEmail: string;
    createdAt: string;
  }>;
  partners: Array<{
    id: string;
    companyName: string;
    partnerCode: string;
    region: string | null;
    status: string;
    userEmail: string;
    createdAt: string;
  }>;
  contacts: Array<{
    id: string;
    fullName: string;
    email: string;
    company: string | null;
    subject: string;
    message: string;
    status: string;
    createdAt: string;
  }>;
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string | null;
    actorEmail: string | null;
    createdAt: string;
  }>;
  currentRole: string;
}

function statusBadgeVariant(status: string) {
  switch (status) {
    case "ACTIVE":
    case "APPROVED":
    case "RESOLVED":
    case "CONVERTED":
      return "green" as const;
    case "PENDING":
    case "PENDING_VERIFICATION":
    case "TRIAL":
    case "IN_PROGRESS":
    case "NEW":
      return "amber" as const;
    case "REJECTED":
    case "SUSPENDED":
    case "DEACTIVATED":
    case "EXPIRED":
    case "CANCELLED":
      return "red" as const;
    default:
      return "slate" as const;
  }
}

export function AdminConsoleClient({ data }: { data: AdminConsoleData }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function mutate(
    id: string,
    url: string,
    body: Record<string, unknown>,
    successMsg: string
  ) {
    setBusyId(id);
    setToast(null);
    try {
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setToast({ type: "error", message: json.error ?? "Update failed." });
      } else {
        setToast({ type: "success", message: successMsg });
        router.refresh();
      }
    } catch {
      setToast({ type: "error", message: "Network error during update." });
    } finally {
      setBusyId(null);
    }
  }

  const tabs: Array<{ id: TabId; label: string; icon: typeof Users }> = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "users", label: `Users (${data.metrics.totalUsers})`, icon: Users },
    { id: "organizations", label: `Orgs (${data.metrics.totalOrganizations})`, icon: Building2 },
    { id: "trials", label: `Trials (${data.metrics.totalTrials})`, icon: CalendarClock },
    { id: "plans", label: "Plans", icon: CreditCard },
    {
      id: "ecosystem",
      label: `Ecosystem (${data.metrics.totalVendors + data.metrics.totalSupport + data.metrics.totalPartners})`,
      icon: Handshake,
    },
    { id: "contacts", label: `Enquiries (${data.contacts.length})`, icon: Mail },
    { id: "audit", label: "Audit Logs", icon: ShieldCheck },
  ];

  const statCards = [
    { label: "Total Users", value: data.metrics.totalUsers, icon: Users, accent: "text-brand-blue" },
    { label: "Organizations", value: data.metrics.totalOrganizations, icon: Building2, accent: "text-brand-dark" },
    { label: "Active Trials", value: data.metrics.activeTrials, icon: CalendarClock, accent: "text-brand-orange" },
    { label: "Expired Trials", value: data.metrics.expiredTrials, icon: CalendarClock, accent: "text-red-500" },
    { label: "Active Subscriptions", value: data.metrics.activeSubscriptions, icon: CreditCard, accent: "text-emerald-600" },
    { label: "Vendors", value: data.metrics.totalVendors, icon: Handshake, accent: "text-sky-600" },
    { label: "Support Accounts", value: data.metrics.totalSupport, icon: ShieldCheck, accent: "text-indigo-600" },
    { label: "Partners", value: data.metrics.totalPartners, icon: Handshake, accent: "text-amber-600" },
    { label: "New Enquiries", value: data.metrics.newContacts, icon: Mail, accent: "text-brand-orange" },
    { label: "Total Trial Leads", value: data.metrics.totalTrials, icon: Activity, accent: "text-brand-dark" },
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors",
                tab === t.id
                  ? "bg-brand-dark text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">
                      {card.label}
                    </span>
                    <Icon className={cn("h-4 w-4", card.accent)} />
                  </div>
                  <p className="mt-2 font-heading text-2xl font-extrabold text-brand-charcoal">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
              <h2 className="font-heading text-base font-bold text-brand-charcoal mb-3">
                Recent Trial Registrations
              </h2>
              <div className="divide-y divide-slate-100 text-xs">
                {data.trials.slice(0, 6).map((tr) => (
                  <div key={tr.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-brand-charcoal truncate">
                        {tr.companyName} — {tr.contactName}
                      </p>
                      <p className="text-slate-500 truncate">
                        {tr.contactEmail} · via {tr.sourceForm}
                      </p>
                    </div>
                    <Badge variant={statusBadgeVariant(tr.status)}>{tr.status}</Badge>
                  </div>
                ))}
                {data.trials.length === 0 && (
                  <p className="py-4 text-slate-400">No trials registered yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
              <h2 className="font-heading text-base font-bold text-brand-charcoal mb-3">
                Recent Contact Enquiries
              </h2>
              <div className="divide-y divide-slate-100 text-xs">
                {data.contacts.slice(0, 6).map((msg) => (
                  <div key={msg.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-brand-charcoal truncate">
                        {msg.subject}
                      </p>
                      <p className="text-slate-500 truncate">
                        {msg.fullName} ({msg.email})
                      </p>
                    </div>
                    <Badge variant={statusBadgeVariant(msg.status)}>{msg.status}</Badge>
                  </div>
                ))}
                {data.contacts.length === 0 && (
                  <p className="py-4 text-slate-400">No contact enquiries yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {tab === "users" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[780px]">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Login</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-brand-charcoal">{u.name}</p>
                      <p className="text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Change role for ${u.email}`}
                        defaultValue={u.roleSlug}
                        disabled={busyId === u.id}
                        onChange={(e) =>
                          mutate(
                            u.id,
                            `/api/admin/users/${u.id}`,
                            { roleSlug: e.target.value },
                            `Updated role for ${u.email}`
                          )
                        }
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                      >
                        {["SUPER_ADMIN", "ADMIN", "HR_MANAGER", "EMPLOYEE", "VENDOR", "SUPPORT", "PARTNER"].map((r) => (
                          <option
                            key={r}
                            value={r}
                            disabled={r === "SUPER_ADMIN" && data.currentRole !== "SUPER_ADMIN"}
                          >
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={statusBadgeVariant(u.status)}>{u.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {formatDate(u.lastLoginAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {u.status === "ACTIVE" ? (
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() =>
                            mutate(
                              u.id,
                              `/api/admin/users/${u.id}`,
                              { status: "DEACTIVATED" },
                              `Deactivated ${u.email}`
                            )
                          }
                          className="rounded border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() =>
                            mutate(
                              u.id,
                              `/api/admin/users/${u.id}`,
                              { status: "ACTIVE" },
                              `Activated ${u.email}`
                            )
                          }
                          className="rounded border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                        >
                          Activate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORGANIZATIONS TAB */}
      {tab === "organizations" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">Organization</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">Members</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.organizations.map((org) => (
                  <tr key={org.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-brand-charcoal">{org.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{org.slug}</td>
                    <td className="py-3 px-4">{org.membersCount}</td>
                    <td className="py-3 px-4">
                      <Badge variant={statusBadgeVariant(org.status)}>{org.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{formatDate(org.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TRIALS TAB */}
      {tab === "trials" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[780px]">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">Company &amp; Contact</th>
                  <th className="py-3 px-4">Form Source</th>
                  <th className="py-3 px-4">Started</th>
                  <th className="py-3 px-4">Expires</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.trials.map((tr) => (
                  <tr key={tr.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-brand-charcoal">{tr.companyName}</p>
                      <p className="text-slate-500">
                        {tr.contactName} ({tr.contactEmail})
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px]">
                        {tr.sourceForm}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{formatDate(tr.startedAt)}</td>
                    <td className="py-3 px-4 text-slate-700 font-medium">{formatDate(tr.expiresAt)}</td>
                    <td className="py-3 px-4">
                      <Badge variant={statusBadgeVariant(tr.status)}>{tr.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        disabled={busyId === tr.id}
                        onClick={() =>
                          mutate(
                            tr.id,
                            `/api/admin/trials/${tr.id}`,
                            { extendDays: 14 },
                            `Extended ${tr.companyName} trial by 14 days`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded border border-brand-blue px-2.5 py-1 text-[11px] font-semibold text-brand-dark hover:bg-brand-blue-light"
                      >
                        <PlusCircle className="h-3 w-3" /> +14d
                      </button>
                      {tr.status !== "CONVERTED" && (
                        <button
                          type="button"
                          disabled={busyId === tr.id}
                          onClick={() =>
                            mutate(
                              tr.id,
                              `/api/admin/trials/${tr.id}`,
                              { status: "CONVERTED" },
                              `Marked ${tr.companyName} as converted`
                            )
                          }
                          className="rounded border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          Convert
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PLANS TAB */}
      {tab === "plans" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {data.plans.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-brand-charcoal">{p.name}</h3>
                <Badge variant={p.isActive ? "green" : "slate"}>
                  {p.isActive ? "ACTIVE" : "INACTIVE"}
                </Badge>
              </div>
              <p className="mt-2 font-heading text-2xl font-extrabold text-brand-dark">
                {p.isCustomPricing
                  ? "Custom Quote"
                  : formatPriceCents(p.monthlyPriceCents, p.currency)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Slug: {p.slug} · Trial: {p.trialDurationDays} days
              </p>
              {data.currentRole === "SUPER_ADMIN" && (
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() =>
                    mutate(
                      p.id,
                      `/api/admin/plans/${p.id}`,
                      { isActive: !p.isActive },
                      `Toggled ${p.name} visibility`
                    )
                  }
                  className="mt-4 rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-brand-charcoal hover:bg-slate-50"
                >
                  {p.isActive ? "Disable Plan" : "Enable Plan"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ECOSYSTEM TAB */}
      {tab === "ecosystem" && (
        <div className="space-y-6">
          {[
            {
              title: "Partners",
              type: "partner",
              rows: data.partners.map((p) => ({
                id: p.id,
                name: p.companyName,
                detail: `${p.partnerCode} · ${p.region ?? "Global"} · ${p.userEmail}`,
                status: p.status,
              })),
            },
            {
              title: "Vendors",
              type: "vendor",
              rows: data.vendors.map((v) => ({
                id: v.id,
                name: v.companyName,
                detail: `${v.category ?? "General"} · ${v.userEmail}`,
                status: v.status,
              })),
            },
            {
              title: "Support Accounts",
              type: "support",
              rows: data.supportAccounts.map((s) => ({
                id: s.id,
                name: s.companyName ?? "Independent Specialist",
                detail: `${s.specialty ?? "Support"} · ${s.userEmail}`,
                status: s.status,
              })),
            },
          ].map((group) => (
            <div key={group.type} className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
              <h3 className="font-heading text-base font-bold text-brand-charcoal mb-3">
                {group.title} ({group.rows.length})
              </h3>
              {group.rows.length === 0 ? (
                <p className="text-xs text-slate-400">No {group.title.toLowerCase()} registered yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {group.rows.map((row) => (
                    <div key={row.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-brand-charcoal">{row.name}</p>
                        <p className="text-slate-500">{row.detail}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={statusBadgeVariant(row.status)}>{row.status}</Badge>
                        <button
                          type="button"
                          disabled={busyId === row.id}
                          onClick={() =>
                            mutate(
                              row.id,
                              `/api/admin/applications/${group.type}/${row.id}`,
                              { status: "APPROVED" },
                              `Approved ${row.name}`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === row.id}
                          onClick={() =>
                            mutate(
                              row.id,
                              `/api/admin/applications/${group.type}/${row.id}`,
                              { status: "REJECTED" },
                              `Rejected ${row.name}`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50"
                        >
                          <XCircle className="h-3 w-3" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* CONTACTS TAB */}
      {tab === "contacts" && (
        <div className="space-y-4">
          {data.contacts.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading text-sm font-bold text-brand-charcoal">
                    {c.subject}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {c.fullName} · {c.email}
                    {c.company ? ` · ${c.company}` : ""} · {formatDateTime(c.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={statusBadgeVariant(c.status)}>{c.status}</Badge>
                  <select
                    aria-label={`Status for enquiry from ${c.email}`}
                    defaultValue={c.status}
                    disabled={busyId === c.id}
                    onChange={(e) =>
                      mutate(
                        c.id,
                        `/api/admin/contacts/${c.id}`,
                        { status: e.target.value },
                        "Enquiry status updated"
                      )
                    }
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                  >
                    {["NEW", "IN_PROGRESS", "RESOLVED", "ARCHIVED"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-700 whitespace-pre-line border-t border-slate-100 pt-3">
                {c.message}
              </p>
            </div>
          ))}
          {data.contacts.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No contact enquiries received yet.
            </div>
          )}
        </div>
      )}

      {/* AUDIT TAB */}
      {tab === "audit" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-semibold text-brand-dark">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {log.entityType}
                    </td>
                    <td className="py-2.5 px-4 text-slate-500">
                      {log.actorEmail ?? "System / Guest"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
