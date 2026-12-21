import type { Metadata } from "next";
import Link from "next/link";
import { Handshake, Globe2, Award, ArrowRight, CheckCircle2 } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { PageHero } from "@/components/marketing/PageHero";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Partner With Us",
  description:
    "Partner Home portal for Global HR implementation, referral, and regional channel partners.",
};

export const dynamic = "force-dynamic";

export default async function PartnerPage() {
  const session = await getServerSession();
  const partnerRecord = session
    ? await prisma.partner.findUnique({ where: { userId: session.sub } })
    : null;

  return (
    <>
      <PageHero
        eyebrow="Partner Ecosystem"
        title="Partner's Home"
        description="Grow with Global HR as an authorised implementation, advisory, or regional channel partner."
        accent="dark"
      />

      <section className="py-16 bg-brand-surface">
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
          {partnerRecord ? (
            <div className="rounded-xl border border-brand-blue/30 bg-white p-7 shadow-card mb-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
                    Authenticated Partner Profile
                  </p>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal">
                    {partnerRecord.companyName}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Partner Code:{" "}
                    <span className="font-mono font-semibold text-brand-dark">
                      {partnerRecord.partnerCode}
                    </span>
                    {partnerRecord.region ? ` · Region: ${partnerRecord.region}` : ""}
                  </p>
                </div>
                <Badge
                  variant={
                    partnerRecord.status === "APPROVED" ||
                    partnerRecord.status === "ACTIVE"
                      ? "green"
                      : partnerRecord.status === "REJECTED"
                        ? "red"
                        : "amber"
                  }
                >
                  {partnerRecord.status}
                </Badge>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-6 text-xs text-slate-500">
                <span>Registered: {formatDate(partnerRecord.createdAt)}</span>
                <Link
                  href="/dashboard"
                  className="text-brand-dark font-semibold hover:text-brand-blue"
                >
                  Open Account Dashboard →
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-card mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <h2 className="font-heading text-xl font-bold text-brand-charcoal">
                  Already a Global HR Partner?
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Sign in with your partner credentials to view your partner code
                  and approval status, or apply to join our network.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/login?type=partner"
                  className="inline-flex h-10 items-center rounded-full border border-brand-dark px-5 text-sm font-semibold text-brand-dark hover:bg-slate-50"
                >
                  Partner Login
                </Link>
                <Link
                  href="/register/partner"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#087CC1] px-5 text-sm font-semibold text-white hover:bg-[#10243D] transition-colors"
                >
                  Register as Partner
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Handshake,
                title: "Dedicated Enablement",
                text: "Collaborate directly with Global HR specialists for client onboarding, product demos, and rollout planning.",
              },
              {
                icon: Globe2,
                title: "Regional Reach",
                text: "Bring modern cloud HR software to organisations in your territory with a unique trackable partner code.",
              },
              {
                icon: Award,
                title: "Approved Ecosystem",
                text: "Every partner application is reviewed by administrators with full RBAC portal protection and audit trails.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-slate-200 bg-white p-6 shadow-card"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-blue-light text-brand-dark mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-brand-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-700">
            {[
              "Unique Global HR Partner ID generated on signup",
              "Real-time approval status in Admin Console",
              "Direct access to product tour & licensing enquiries",
            ].map((b) => (
              <div
                key={b}
                className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-3"
              >
                <CheckCircle2 className="h-4 w-4 text-brand-blue shrink-0" />
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
