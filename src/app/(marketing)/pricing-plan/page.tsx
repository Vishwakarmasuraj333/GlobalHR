import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { PricingShowcaseClient } from "@/components/marketing/PricingShowcaseClient";
import { TrialForm } from "@/components/forms/TrialForm";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
  title: "Pricing Plans — Packages for All Startup Sizes",
  description:
    "Explore Global HR's transparent pricing packages: Essential (FREE), Standard (£9.99), Professional (£19.99), Enterprise (£59.99), and Custom (£219.99) per user/month.",
};

const HERO_BADGES = [
  "No Credit Card for Free Trial",
  "On-Demand Module Add-Ons",
  "Up to 25% Support Discount",
  "Multi-Company & SSL Ready",
];

export default function PricingPage() {
  return (
    <div className="w-full overflow-x-hidden">
      {/* 1. HERO BANNER — Matching globalhruk.com/pricing-plan */}
      <section
        aria-labelledby="pricing-hero-heading"
        className="relative w-full overflow-hidden bg-[#161B21] text-white min-h-[320px] sm:min-h-[380px] lg:min-h-[420px] flex items-center"
      >
        <Image
          src="/images/pricing-hero.jpg"
          alt="Professional working on a laptop at a wooden desk in a modern office"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0E1318]/80 via-[#151D26]/72 to-[#0E1318]/88"
        />

        <div className="relative z-10 mx-auto max-w-[1170px] px-4 py-14 sm:px-6 sm:py-18 lg:px-8 text-center">
          <span className="animate-hero-down inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-white/95 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
            Pricing Plans
          </span>

          <h1
            id="pricing-hero-heading"
            className="animate-hero-up anim-delay-1 mx-auto mt-4 max-w-3xl font-heading text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-white leading-[1.15]"
          >
            Packages for all startup sizes
          </h1>

          <p className="animate-hero-up anim-delay-2 mx-auto mt-3.5 max-w-2xl text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed">
            Global HR has created an affordable pricing model that reflects the
            size of your organisation.
          </p>

          <div className="animate-hero-up anim-delay-3 mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-brand-orange px-6 text-sm font-semibold text-slate-950 shadow-lg transition-colors hover:bg-brand-orange-hover hover:text-white"
            >
              Start Free Trial
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#compare-plans"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Compare All 5 Plans
            </a>
          </div>

          <ul className="mx-auto mt-9 flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs sm:text-sm text-white/85">
            {HERO_BADGES.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-brand-blue"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. INTRO + 5-TIER PRICING CARDS + FULL COMPARISON MATRIX */}
      <section
        aria-labelledby="pricing-packages-heading"
        className="w-full bg-brand-surface py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up" className="mx-auto max-w-4xl mb-10 sm:mb-12">
            <h2
              id="pricing-packages-heading"
              className="font-heading text-2xl sm:text-3xl font-bold text-center text-brand-charcoal"
            >
              Packages for all startup sizes
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-8 text-sm text-slate-600 leading-relaxed text-center sm:text-left">
              <p>
                Global HR has created an affordable pricing model that reflects
                the size of your organisation. Our charges are transparent and
                based on the functions you wish to use as well as the number of
                staff you employ.
              </p>
              <p>
                We also offer a free trial so you can be confident in the system
                before you part with any money. Scale up or add functional
                modules on demand whenever your team grows.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="zoom" delay={100}>
            <PricingShowcaseClient />
          </ScrollReveal>
        </div>
      </section>

      {/* 3. BOTTOM CTA — "Is Global HR right for your business?" */}
      <section
        aria-labelledby="pricing-cta-heading"
        className="w-full border-t border-slate-200 bg-white py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8 text-center">
          <h2
            id="pricing-cta-heading"
            className="font-heading text-2xl sm:text-3xl font-bold text-brand-charcoal"
          >
            Is Global HR right for your business?
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600">
            Contact us for a personalised tour — or launch your free trial right
            away.
          </p>

          <div className="mt-8 sm:mt-10">
            <TrialForm variant="light" sourceForm="cta_section" />
          </div>
        </div>
      </section>
    </div>
  );
}
