import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MonitorCog,
  Shuffle,
  UsersRound,
  HelpCircle,
  Monitor,
  Tablet,
  Smartphone,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import { DeviceMockup } from "@/components/home/DeviceMockup";
import { TrialSection } from "@/components/home/TrialSection";
import { ShowcaseModulesClient } from "@/components/marketing/ShowcaseModulesClient";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import {
  SHOWCASE_MODULES,
  SHOWCASE_SERVICE_PILLARS,
  type ServiceIconName,
} from "@/config/showcase-modules";

export const metadata: Metadata = {
  title: "Showcase — 40+ Cloud HR Modules",
  description:
    "Explore Global HR's complete cloud-based HR solution featuring 40 integrated modules across attendance, leave, recruitment, performance, payroll prep, and enterprise security.",
};

const SERVICE_ICON_MAP: Record<ServiceIconName, LucideIcon> = {
  MonitorCog,
  Shuffle,
  UsersRound,
  HelpCircle,
};

const HERO_HIGHLIGHTS = [
  `${SHOWCASE_MODULES.length} Integrated Modules`,
  "Cloud & Mobile Ready",
  "Free Data Migration",
  "UK Support Desk (9am–5pm)",
];

export default function ShowcasePage() {
  return (
    <div className="w-full overflow-x-hidden">
      {/* 1. HERO BANNER — Executive cupping-hands backdrop matching globalhruk.com/showcase */}
      <section
        aria-labelledby="showcase-hero-heading"
        className="relative w-full overflow-hidden bg-[#1D232A] text-white min-h-[420px] sm:min-h-[480px] lg:min-h-[540px] flex items-start sm:items-center"
      >
        <Image
          src="/images/showcase-hero.jpg"
          alt="Business executive holding open hands framing Global HR cloud solution"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_72%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0F141A]/55 via-[#0F141A]/30 to-[#0F141A]/40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(0,0,0,0.45)_0%,transparent_60%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1170px] px-4 pt-12 pb-32 sm:px-6 sm:pt-12 sm:pb-36 lg:px-8 lg:pt-14 lg:pb-40 text-center">
          <span className="animate-hero-down inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/95 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
            Product Showcase
          </span>

          <h1
            id="showcase-hero-heading"
            className="animate-hero-up anim-delay-1 mx-auto mt-5 max-w-2xl font-heading text-3xl font-bold tracking-tight text-white leading-[1.16] drop-shadow-md sm:text-4xl lg:text-[44px]"
          >
            Global HR : Cloud based complete HR Solution
          </h1>

          <p className="animate-hero-up anim-delay-2 mx-auto mt-4 max-w-xl text-sm sm:text-base lg:text-lg text-white/92 leading-relaxed drop-shadow-sm">
            Everything a company needs to manage its most important asset: its
            Human Resources.
          </p>

          <div className="animate-hero-up anim-delay-3 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#modules-grid"
              className="group inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-brand-orange-accent px-6 text-sm font-semibold text-white shadow-lg shadow-black/35 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D14D1E] hover:shadow-xl"
            >
              Explore All {SHOWCASE_MODULES.length} Modules
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
            <Link
              href="/register"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-full border border-white/30 bg-black/25 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
            >
              Start 14-Day Free Trial
            </Link>
          </div>

          <ul className="mx-auto mt-10 flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-2.5 border-t border-white/15 pt-6 text-xs sm:text-sm text-white/90">
            {HERO_HIGHLIGHTS.map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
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

      {/* 2. ONE-STOP HR SOLUTION — 4 Service Pillars */}
      <section
        aria-labelledby="showcase-services-heading"
        className="w-full bg-white py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2
              id="showcase-services-heading"
              className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-brand-charcoal"
            >
              Offering a one-stop HR solution for small and medium businesses.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Customise Global HR to suit your needs and reflect your brand.
            </p>
          </div>

          <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
            {SHOWCASE_SERVICE_PILLARS.map((pillar, idx) => {
              const Icon = SERVICE_ICON_MAP[pillar.icon];
              return (
                <ScrollReveal
                  key={pillar.id}
                  direction={idx % 2 === 0 ? "left" : "right"}
                  delay={Math.floor(idx / 2) * 120}
                >
                <div
                  className="group h-full flex items-start gap-4 sm:gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-card transition-all duration-300 ease-out hover:-translate-y-1 hover:border-brand-blue/50 hover:shadow-elevated"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-blue-light text-brand-dark transition-all duration-300 ease-out group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-brand-dark group-hover:text-white group-hover:shadow-md">
                    <Icon className="h-6 w-6" strokeWidth={1.85} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading text-base sm:text-lg font-bold text-brand-charcoal">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>
                  </div>
                </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. WORK SMARTER, WORK BETTER — Complete 40-Module Showcase Grid */}
      <section
        id="modules-grid"
        aria-labelledby="showcase-modules-heading"
        className="w-full scroll-mt-20 border-y border-slate-200/80 bg-brand-surface py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-10 sm:mb-12">
            <span className="inline-block rounded-full bg-brand-orange-accent/10 px-3 py-1 text-xs font-semibold text-brand-orange-accent">
              Complete Module Suite
            </span>
            <h2
              id="showcase-modules-heading"
              className="mt-3 font-heading text-2xl sm:text-3xl font-bold tracking-tight text-brand-charcoal"
            >
              Work Smarter, Work Better.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Global HR is a cloud-based Human Resources solution that provides
              businesses with an easy way to manage their day-to-day HR needs.
            </p>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              We understand that for many companies, managing HR with
              spreadsheets can get in the way of the important stuff — like
              growing your business — which is why we created it.
            </p>
          </div>

          <ShowcaseModulesClient />
        </div>
      </section>

      {/* 4. CROSS-DEVICE RESPONSIVE EXPERIENCE */}
      <section className="w-full py-14 sm:py-16 bg-brand-blue text-white">
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <ScrollReveal direction="left">
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
              Multi-Device Workspace
            </span>
            <h2 className="mt-3 font-heading text-2xl sm:text-3xl font-bold leading-tight">
              Built for Every Screen in Your Organisation
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/90 leading-relaxed">
              Give HR managers and employees instant one-click access to
              attendance, performance appraisals, goal tracking, recruitment,
              leave management, and the company directory from anywhere.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs sm:text-sm font-medium text-white/95">
              <span className="inline-flex items-center gap-1.5">
                <Monitor className="h-4 w-4" aria-hidden="true" /> Desktop
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Tablet className="h-4 w-4" aria-hidden="true" /> Tablet
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-4 w-4" aria-hidden="true" /> Mobile
              </span>
            </div>
          </ScrollReveal>
          <ScrollReveal direction="right" delay={120}>
            <div className="animate-float-slow">
              <DeviceMockup variant="orange" />
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="w-full py-14 sm:py-16 bg-white">
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <ScrollReveal direction="left" delay={120} className="order-2 lg:order-1 rounded-2xl bg-brand-charcoal p-6 sm:p-8 shadow-elevated">
            <div className="animate-float-slow">
              <DeviceMockup variant="blue" />
            </div>
          </ScrollReveal>
          <ScrollReveal direction="right" className="order-1 lg:order-2">
            <span className="inline-block rounded-full bg-brand-blue-light px-3 py-1 text-xs font-semibold text-brand-dark">
              Executive Suite
            </span>
            <h2 className="mt-3 font-heading text-2xl sm:text-3xl font-bold text-brand-charcoal leading-tight">
              Enterprise Analytics &amp; Document Security
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Track headcount, review completion, leave balances, and policy
              compliance in real time — backed by centralised document storage
              and server-enforced access control.
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs sm:text-sm font-semibold text-brand-dark">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              Role-Based Security &amp; Audit Logging Built In
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/pricing-plan"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-dark px-6 text-sm font-semibold text-white hover:bg-brand-dark-hover transition-colors"
              >
                Explore Plans
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center rounded-full border border-slate-300 px-6 text-sm font-semibold text-brand-charcoal hover:bg-slate-50 transition-colors"
              >
                Request a Demo
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 5. FREE TRIAL CTA */}
      <TrialSection />
    </div>
  );
}
