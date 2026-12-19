"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight, ShieldCheck } from "lucide-react";
import { cn, formatPriceCents } from "@/lib/utils";

export interface PublicPlan {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  monthlyPriceCents: number | null;
  yearlyPriceCents: number | null;
  currency: string;
  isCustomPricing: boolean;
  isTrialPlan: boolean;
  trialDurationDays: number;
  maxEmployees: number | null;
  features: string[];
  isHighlighted: boolean;
}

export function PricingCards({ plans }: { plans: PublicPlan[] }) {
  const [interval, setInterval] = useState<"MONTHLY" | "YEARLY">("MONTHLY");

  return (
    <div>
      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-3 mb-10">
        <span
          className={cn(
            "text-sm font-medium",
            interval === "MONTHLY" ? "text-brand-dark font-semibold" : "text-slate-500"
          )}
        >
          Monthly billing
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={interval === "YEARLY"}
          aria-label="Toggle between monthly and yearly billing"
          onClick={() =>
            setInterval((prev) => (prev === "MONTHLY" ? "YEARLY" : "MONTHLY"))
          }
          className={cn(
            "relative inline-flex h-7 w-14 items-center rounded-full transition-colors",
            interval === "YEARLY" ? "bg-brand-blue" : "bg-slate-300"
          )}
        >
          <span
            className={cn(
              "inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform",
              interval === "YEARLY" ? "translate-x-8" : "translate-x-1"
            )}
          />
        </button>
        <span
          className={cn(
            "text-sm font-medium",
            interval === "YEARLY" ? "text-brand-dark font-semibold" : "text-slate-500"
          )}
        >
          Yearly billing
        </span>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 items-stretch">
        {plans.map((plan) => {
          const priceCents =
            interval === "MONTHLY"
              ? plan.monthlyPriceCents
              : plan.yearlyPriceCents;
          const displayPrice = plan.isCustomPricing
            ? "Custom Quote"
            : formatPriceCents(priceCents, plan.currency);

          return (
            <div
              key={plan.id}
              className={cn(
                "flex flex-col rounded-xl border bg-white p-7 shadow-card transition-shadow hover:shadow-elevated",
                plan.isHighlighted
                  ? "border-brand-blue ring-2 ring-brand-blue/20 relative"
                  : "border-slate-200"
              )}
            >
              {plan.isHighlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-orange px-3.5 py-0.5 text-xs font-bold text-white shadow">
                  Recommended Start
                </span>
              )}

              <div>
                <h2 className="font-heading text-xl font-bold text-brand-charcoal">
                  {plan.name}
                </h2>
                {plan.tagline && (
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                    {plan.tagline}
                  </p>
                )}
              </div>

              <div className="mt-6 border-y border-slate-100 py-5">
                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-3xl font-extrabold text-brand-dark">
                    {displayPrice}
                  </span>
                  {!plan.isCustomPricing && priceCents === 0 && (
                    <span className="text-xs font-semibold text-slate-500">
                      for {plan.trialDurationDays} days
                    </span>
                  )}
                  {!plan.isCustomPricing &&
                    priceCents !== null &&
                    priceCents > 0 && (
                      <span className="text-xs text-slate-500">
                        / {interval === "MONTHLY" ? "month" : "year"}
                      </span>
                    )}
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  {plan.maxEmployees
                    ? `Up to ${plan.maxEmployees} employees`
                    : "Unlimited employees"}
                </p>
              </div>

              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                {plan.isTrialPlan ? (
                  <Link
                    href="/register"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 text-sm font-semibold text-white hover:bg-brand-orange-hover transition-colors"
                  >
                    Start Free Trial
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    href={`/contact?subject=${encodeURIComponent(`Pricing quote for ${plan.name} (${interval.toLowerCase()})`)}`}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-dark px-6 text-sm font-semibold text-white hover:bg-brand-dark-hover transition-colors"
                  >
                    Request Pricing Quote
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pricing Transparency Notice */}
      <div className="mt-10 rounded-lg border border-sky-200 bg-brand-blue-light/60 p-4 text-xs text-slate-700 flex items-start gap-3 max-w-3xl mx-auto">
        <ShieldCheck className="h-5 w-5 text-brand-dark shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Transparent pricing policy:</strong> Only our{" "}
          <strong>14-day free trial</strong> ($0, no credit card required) is
          publicly fixed. Commercial Business and Enterprise licensing is quoted
          directly based on your organisation&apos;s headcount and required modules.
          Administrators can manage published rates directly in the Admin Console.
        </p>
      </div>
    </div>
  );
}
