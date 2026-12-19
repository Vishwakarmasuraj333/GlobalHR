import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { PageHero } from "@/components/marketing/PageHero";
import { formatPriceCents } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shop & Add-Ons",
  description:
    "Browse Global HR subscription packages and request quotes for commercial licensing.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <>
      <PageHero
        eyebrow="Global HR Shop"
        title="Software Plans & Licensing"
        description="Start immediately with our free 14-day trial or request a commercial quotation tailored to your organisation."
        accent="dark"
      />

      <section className="py-16 bg-brand-surface">
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-card"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-blue-light text-brand-dark mb-4">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <h2 className="font-heading text-lg font-bold text-brand-charcoal">
                  {plan.name}
                </h2>
                <p className="mt-1 text-2xl font-extrabold text-brand-dark">
                  {plan.isCustomPricing
                    ? "Custom Quote"
                    : formatPriceCents(plan.monthlyPriceCents, plan.currency)}
                </p>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed flex-1">
                  {plan.description}
                </p>
                <div className="mt-6">
                  {plan.isTrialPlan ? (
                    <Link
                      href="/register"
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-orange text-xs font-semibold text-white hover:bg-brand-orange-hover transition-colors"
                    >
                      Activate Free Trial
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <Link
                      href={`/contact?subject=${encodeURIComponent(`Shop enquiry: ${plan.name}`)}`}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-dark text-xs font-semibold text-white hover:bg-brand-dark-hover transition-colors"
                    >
                      Request Commercial Quote
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex items-start gap-2.5 max-w-3xl mx-auto">
            <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Online payment gateway status:</strong> Stripe checkout is
              not yet configured in this environment (see <code>.env.example</code>).
              Commercial purchases are handled via verified quote request — no mock
              or fake card charges are performed.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
