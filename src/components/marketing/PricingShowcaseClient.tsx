"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  Minus,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Headphones,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  PRICING_TIERS,
  PRICING_MATRIX_ROWS,
  type PricingFeatureGroup,
  type PricingTier,
} from "@/config/pricing-plans";

const MATRIX_GROUPS: Array<"All" | PricingFeatureGroup> = [
  "All",
  "Core Platform",
  "Attendance & Time",
  "Talent & Operations",
  "Finance & Enterprise",
  "Reporting & Security",
];

function formatGbp(amount: number): string {
  return `£${amount.toFixed(2)}`;
}

function MatrixCell({
  value,
  highlighted,
}: {
  value: boolean | string;
  highlighted?: boolean;
}) {
  if (value === true) {
    return (
      <span
        className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
          highlighted
            ? "bg-brand-dark text-white"
            : "bg-brand-blue-light text-brand-dark"
        }`}
        aria-label="Included"
      >
        <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex items-center justify-center text-slate-300" aria-label="Not included">
        <Minus className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
        highlighted
          ? "bg-brand-dark text-white"
          : "bg-slate-100 text-brand-charcoal"
      }`}
    >
      {value}
    </span>
  );
}

export function PricingShowcaseClient() {
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("monthly");
  const [expandedCards, setExpandedCards] = React.useState<Record<string, boolean>>({});
  const [activeGroup, setActiveGroup] = React.useState<"All" | PricingFeatureGroup>("All");

  const toggleCard = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const anyCollapsed = PRICING_TIERS.some((t) => !expandedCards[t.id]);
    const next: Record<string, boolean> = {};
    for (const tier of PRICING_TIERS) next[tier.id] = anyCollapsed;
    setExpandedCards(next);
  };

  const filteredRows = React.useMemo(
    () =>
      activeGroup === "All"
        ? PRICING_MATRIX_ROWS
        : PRICING_MATRIX_ROWS.filter((r) => r.group === activeGroup),
    [activeGroup]
  );

  const anyExpanded = PRICING_TIERS.some((t) => expandedCards[t.id]);

  return (
    <div>
      {/* Billing Toggle */}
      <div className="mb-10 flex flex-col items-center gap-3">
        <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            aria-pressed={billing === "monthly"}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-semibold transition-all ${
              billing === "monthly"
                ? "bg-brand-dark text-white shadow-sm"
                : "text-slate-600 hover:text-brand-charcoal"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling("yearly")}
            aria-pressed={billing === "yearly"}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-semibold transition-all ${
              billing === "yearly"
                ? "bg-brand-dark text-white shadow-sm"
                : "text-slate-600 hover:text-brand-charcoal"
            }`}
          >
            Yearly (12×)
          </button>
        </div>
        <p className="text-xs text-slate-500 text-center">
          {billing === "monthly"
            ? "Transparent per-user monthly rates in GBP. Cancel or adjust modules anytime."
            : "Annualised totals shown for budgeting convenience (12 × monthly per-user rate)."}
        </p>
      </div>

      {/* 5-Tier Responsive Pricing Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 items-stretch">
        {PRICING_TIERS.map((tier: PricingTier) => {
          const isFeatured = Boolean(tier.highlighted);
          const isExpanded = Boolean(expandedCards[tier.id]);
          const shownFeatures = isExpanded ? tier.features : tier.highlights;
          const displayPrice =
            tier.monthlyPriceGbp === 0
              ? "FREE"
              : billing === "monthly"
                ? formatGbp(tier.monthlyPriceGbp)
                : formatGbp(tier.monthlyPriceGbp * 12);
          const displayUnit =
            tier.monthlyPriceGbp === 0
              ? tier.priceUnit
              : billing === "monthly"
                ? "/user/month"
                : "/user/year";

          return (
            <article
              key={tier.id}
              className={`relative flex flex-col rounded-2xl border p-5 transition-all duration-200 ${
                isFeatured
                  ? "border-brand-dark bg-brand-dark text-white shadow-2xl shadow-brand-dark/25 ring-2 ring-brand-blue/40 xl:-my-3 xl:py-8 hover:-translate-y-1"
                  : "border-slate-200 bg-white text-brand-charcoal shadow-card hover:-translate-y-1 hover:border-brand-blue/45 hover:shadow-elevated"
              }`}
            >
              {tier.badge && (
                <span
                  className={`absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide shadow ${
                    isFeatured
                      ? "bg-brand-orange text-slate-950"
                      : "bg-brand-blue text-white"
                  }`}
                >
                  {isFeatured && <Sparkles className="h-3 w-3" aria-hidden="true" />}
                  {tier.badge}
                </span>
              )}

              {/* Header */}
              <div className="text-center pt-1">
                <h3
                  className={`font-heading text-xl font-bold ${
                    isFeatured ? "text-white" : "text-brand-dark"
                  }`}
                >
                  {tier.name}
                </h3>

                <div className="mt-3 flex flex-col items-center justify-center">
                  <span
                    className={`font-heading text-3xl font-extrabold tracking-tight ${
                      isFeatured ? "text-white" : "text-brand-charcoal"
                    }`}
                  >
                    {displayPrice}
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] font-medium ${
                      isFeatured ? "text-sky-200" : "text-slate-500"
                    }`}
                  >
                    {displayUnit}
                  </span>
                </div>

                <div
                  className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${
                    isFeatured
                      ? "bg-white/15 text-sky-100"
                      : "bg-brand-blue-light/80 text-brand-dark"
                  }`}
                >
                  <Headphones className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{tier.supportSummary}</span>
                </div>
              </div>

              {/* Description */}
              <p
                className={`mt-4 border-y py-3.5 text-[12px] leading-relaxed text-center ${
                  isFeatured
                    ? "border-white/15 text-white/85"
                    : "border-slate-100 text-slate-600"
                }`}
              >
                {tier.description}
              </p>

              {/* CTA */}
              <div className="mt-4">
                <Link
                  href={tier.ctaHref}
                  className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-all duration-150 ${
                    isFeatured
                      ? "bg-brand-orange text-slate-950 hover:bg-brand-orange-hover hover:text-white shadow-md"
                      : tier.id === "essential"
                        ? "bg-brand-blue text-white hover:bg-brand-blue-hover"
                        : "bg-brand-dark text-white hover:bg-brand-dark-hover"
                  }`}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {/* Features List */}
              <ul className="mt-5 flex-1 space-y-2 text-[12px] leading-snug">
                {shownFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isFeatured ? "text-brand-orange" : "text-brand-blue"
                      }`}
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                    <span className={isFeatured ? "text-white/95" : "text-slate-700"}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Expand / Collapse */}
              <button
                type="button"
                onClick={() => toggleCard(tier.id)}
                aria-expanded={isExpanded}
                className={`mt-4 inline-flex w-full items-center justify-center gap-1 rounded-lg border py-2 text-[11px] font-semibold transition-colors ${
                  isFeatured
                    ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                    : "border-slate-200 bg-slate-50 text-brand-dark hover:bg-brand-blue-light/60"
                }`}
              >
                {isExpanded ? (
                  <>
                    Show highlights <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    All {tier.features.length} features <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>

      {/* Expand/Collapse All Helper */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          type="button"
          onClick={expandAll}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-dark hover:text-brand-blue transition-colors"
        >
          {anyExpanded ? (
            <>
              <ChevronUp className="h-4 w-4" /> Collapse all feature lists
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" /> Expand all feature lists side-by-side
            </>
          )}
        </button>
      </div>

      {/* Transparent Billing Callout */}
      <div className="mx-auto mt-8 flex max-w-4xl items-start gap-3 rounded-xl border border-sky-200 bg-brand-blue-light/65 p-4 text-xs sm:text-sm text-slate-700">
        <ShieldCheck
          className="mt-0.5 h-5 w-5 shrink-0 text-brand-dark"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <strong>Transparent pricing &amp; free evaluation:</strong> Global HR
          charges only for the functional modules you use and the staff you
          employ. Start with a <strong>free trial</strong> (no credit card
          required) so you can be confident in the platform before committing to
          a paid subscription.
        </p>
      </div>

      {/* Full Interactive Comparison Matrix */}
      <div id="compare-plans" className="mt-16 sm:mt-20 scroll-mt-24">
        <div className="mx-auto max-w-2xl text-center mb-8">
          <span className="inline-block rounded-full bg-brand-blue-light px-3 py-1 text-xs font-semibold text-brand-dark">
            Side-by-Side Breakdown
          </span>
          <h2 className="mt-3 font-heading text-2xl sm:text-3xl font-bold text-brand-charcoal">
            Compare All 5 Packages
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Filter by category to quickly see which package matches your
            organisation&apos;s workflows.
          </p>
        </div>

        {/* Group Filter Pills */}
        <div
          className="mb-5 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0"
          role="tablist"
          aria-label="Filter comparison matrix by module group"
        >
          {MATRIX_GROUPS.map((group) => {
            const active = activeGroup === group;
            return (
              <button
                key={group}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveGroup(group)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-brand-dark text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-brand-blue/40 hover:text-brand-dark"
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>

        {/* Scrollable Responsive Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="sticky left-0 z-10 bg-slate-50 px-4 py-4 font-heading text-xs font-bold uppercase tracking-wide text-slate-600 sm:px-5 shadow-[1px_0_0_0_#e2e8f0]">
                  Module / Capability
                </th>
                {PRICING_TIERS.map((tier) => (
                  <th
                    key={tier.id}
                    className={`px-3 py-4 text-center ${
                      tier.highlighted
                        ? "bg-brand-dark text-white"
                        : "text-brand-charcoal"
                    }`}
                  >
                    <div className="font-heading text-sm font-bold">
                      {tier.name}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] font-medium ${
                        tier.highlighted ? "text-sky-200" : "text-slate-500"
                      }`}
                    >
                      {tier.priceLabel}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/70 transition-colors">
                  <td className="sticky left-0 z-10 bg-white px-4 py-3 font-medium text-brand-charcoal sm:px-5 shadow-[1px_0_0_0_#f1f5f9]">
                    <div>{row.feature}</div>
                    <div className="text-[10.5px] font-normal text-slate-400">
                      {row.group}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <MatrixCell value={row.essential} />
                  </td>
                  <td className="px-3 py-3 text-center">
                    <MatrixCell value={row.standard} />
                  </td>
                  <td className="px-3 py-3 text-center">
                    <MatrixCell value={row.professional} />
                  </td>
                  <td className="bg-brand-blue-light/35 px-3 py-3 text-center">
                    <MatrixCell value={row.enterprise} highlighted />
                  </td>
                  <td className="px-3 py-3 text-center">
                    <MatrixCell value={row.custom} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
