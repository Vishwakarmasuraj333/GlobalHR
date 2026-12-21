import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Maximize2,
  Settings,
  Sparkles,
} from "lucide-react";
import {
  SmartDashboardPreview,
  AbsenceHolidayPreview,
  PerformanceReviewPreview,
  TimeTrackingPreview,
  RecruitmentPreview,
} from "@/components/marketing/TourPreviews";
import { TourWalkthroughPlayer } from "@/components/marketing/TourWalkthroughPlayer";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const AT_A_GLANCE_ITEMS = [
  "Personal details – including diversity, work permits, employment checks etc.",
  "Jobs and salary history – including multi-post and multi-currency capability",
  "Employment details – contracts and T&Cs",
  "Disciplinary and grievances",
  "Skills and competencies – linked with training and performance management",
  "Absence and holidays – work patterns, part-time calculations, holiday rules, TOIL, flexitime",
  "Benefit, Overtime and Fees management",
  "Salary modelling",
  "Flexible organisational structures",
  "Full reporting and management analytics",
];

export function ToursContent() {
  return (
    <div className="w-full overflow-x-hidden">
      {/* 1. HERO BANNER — Executive smartphone + orange hex icons matching globalhruk.com/tour */}
      <section
        aria-labelledby="tour-hero-heading"
        className="relative w-full overflow-hidden bg-[#1D2D3D] text-white min-h-[340px] sm:min-h-[410px] lg:min-h-[460px] flex items-center"
      >
        <Image
          src="/images/tour-hero.jpg"
          alt="Business executive holding smartphone with floating Global HR hexagonal module icons"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#13202E]/78 via-[#13202E]/62 to-[#13202E]/78 md:bg-gradient-to-r md:from-[#122030]/90 md:via-[#17283A]/68 md:to-transparent"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1140px] px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="max-w-xl text-center md:text-left">
            <span className="animate-hero-down inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-white/95 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              Interactive Product Tour
            </span>

            <h1
              id="tour-hero-heading"
              className="animate-hero-up anim-delay-1 mt-4 font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-white leading-[1.15] drop-shadow-sm"
            >
              Take a tour of Global HR
            </h1>

            <p className="animate-hero-up anim-delay-2 mt-3.5 text-sm sm:text-base lg:text-lg text-white/90 leading-relaxed drop-shadow-sm">
              Check out our easy to use HR software features for yourself.
            </p>

            <div className="animate-hero-up anim-delay-3 mt-7 flex flex-col sm:flex-row items-center md:items-start justify-center md:justify-start gap-3">
              <Link
                href="/register"
                className="group inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-brand-orange-accent px-6 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#D14D1E]"
              >
                Start 14-Day Free Trial
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/showcase"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
              >
                Explore 40 Modules
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TWO FEATURE PILLARS — Access Anytime Anywhere & It's Flexible */}
      <section className="w-full bg-white py-10 sm:py-12 border-b border-slate-100">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <ScrollReveal direction="left">
            <div className="group h-full flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue/50 hover:shadow-card">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue-light text-brand-dark transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-brand-dark group-hover:text-white">
                <Maximize2 className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-brand-charcoal">
                  Access Anytime Anywhere
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Because Global HR is cloud-based, your employees can access it
                  from almost any device — PCs, laptops, tablets, and smartphones —
                  anywhere in the world.
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right" delay={100}>
            <div className="group h-full flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue/50 hover:shadow-card">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue-light text-brand-dark transition-all duration-300 group-hover:scale-110 group-hover:rotate-45 group-hover:bg-brand-dark group-hover:text-white">
                <Settings className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-brand-charcoal">
                  It&apos;s Flexible
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Build and configure a bespoke HR platform that aligns with your
                  exact processes, policies, and approval chains — without needing
                  internal IT support.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. INTERACTIVE WALKTHROUGH BAND (replaces unavailable YouTube video) */}
      <section
        aria-label="Interactive Product Walkthrough"
        className="w-full bg-[#DCE1E6] py-12 sm:py-16"
      >
        <ScrollReveal direction="zoom" className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
          <TourWalkthroughPlayer />
        </ScrollReveal>
      </section>

      {/* 4. WHITE BAND — Save time, work smarter */}
      <section
        aria-labelledby="tour-smart-heading"
        className="w-full bg-white text-brand-charcoal py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-center">
          <ScrollReveal direction="left" className="lg:col-span-6 space-y-4">
            <h2
              id="tour-smart-heading"
              className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-brand-charcoal"
            >
              Save time, work smarter
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              There is little point in having to struggle to learn a new HR
              system. We believe in more than that — an intuitive interface you
              actually love to use for daily HR tasks, reducing training time
              across your whole team.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              Easily record personal details, monitor attendance, approve leave,
              schedule shifts, and review documents from one clean hub designed
              around real HR workflows.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              Automated prompts and role-based dashboards keep everyone aligned
              and save HR managers hours every single week.
            </p>
          </ScrollReveal>
          <ScrollReveal direction="right" delay={120} className="lg:col-span-6">
            <SmartDashboardPreview />
          </ScrollReveal>
        </div>
      </section>

      {/* 5. ORANGE BAND (#EC622A) — Manage Absence/Holiday the Easy Way */}
      <section
        aria-labelledby="tour-absence-heading"
        className="w-full bg-[#EC622A] text-white py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-center">
          <ScrollReveal direction="left" delay={100} className="order-2 lg:order-1 lg:col-span-6">
            <AbsenceHolidayPreview />
          </ScrollReveal>
          <ScrollReveal direction="right" className="order-1 lg:order-2 lg:col-span-6 space-y-4">
            <h2
              id="tour-absence-heading"
              className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white"
            >
              Manage Absence/Holiday the Easy Way
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
              Do you still rely on spreadsheets or email chains to track staff
              leave? Our automated Absence &amp; Holiday module eliminates clash
              headaches and keeps managers informed in real time.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
              Employees can view remaining balances, request annual leave, sick
              days, or TOIL from any device, while managers approve requests in
              a single click with shared team calendars.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
              Configure custom accrual rules, part-time pro-rata calculations,
              carry-over limits, and regional public holidays effortlessly.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* 6. CALLOUT STRIP — Is Global HR right for your Organisation? Buy it now. */}
      <div className="w-full border-y border-slate-200 bg-[#F2F5F8] py-5 px-4 text-center">
        <Link
          href="/pricing-plan"
          className="group inline-flex flex-wrap items-center justify-center gap-2 font-heading text-sm sm:text-base font-bold text-brand-dark hover:text-brand-orange-accent transition-colors"
        >
          <span>Is Global HR right for your Organisation?</span>
          <span className="inline-flex items-center gap-1 underline decoration-brand-blue/60 underline-offset-4 group-hover:decoration-brand-orange-accent">
            Buy it now
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>

      {/* 7. BRIGHT BLUE BAND (#23A7DF) — Streamline performance reviews */}
      <section
        aria-labelledby="tour-performance-heading"
        className="w-full bg-[#23A7DF] text-white py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-center">
          <ScrollReveal direction="left" className="lg:col-span-6 space-y-4">
            <h2
              id="tour-performance-heading"
              className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white"
            >
              Streamline performance reviews
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
              When it comes to performance management, whether your emphasis is
              on an annual appraisal, a regular assessment journal or getting
              feedback via 360° reviews, Global HR will facilitate the entire
              process enabling employees and their managers to record the
              details online.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
              With prompts for completion and linkage with your competency
              frameworks and organisational goals, Global HR will guide each
              person through the process and help manage outcomes that will have
              a genuine development impact on pay.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
              Easily manage any style of performance review, from
              straightforward yearly appraisals to multi-stage reviews
              throughout the year.
            </p>
          </ScrollReveal>
          <ScrollReveal direction="right" delay={120} className="lg:col-span-6">
            <PerformanceReviewPreview />
          </ScrollReveal>
        </div>
      </section>

      {/* 8. WHITE BAND — Make time tracking a breeze */}
      <section
        aria-labelledby="tour-time-heading"
        className="w-full bg-white text-brand-charcoal py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-center">
          <ScrollReveal direction="left" delay={100} className="order-2 lg:order-1 lg:col-span-6">
            <TimeTrackingPreview />
          </ScrollReveal>
          <ScrollReveal direction="right" className="order-1 lg:order-2 lg:col-span-6 space-y-4">
            <h2
              id="tour-time-heading"
              className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-brand-charcoal"
            >
              Make time tracking a breeze
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              For many organisations, timesheets are an essential business tool,
              helping to inform resourcing and drive billing. However, they can
              take up way too much of everyone&apos;s time.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              Global HR&apos;s integrated Time module helps streamline every
              aspect of time recording, from set-up and distribution of
              timesheets to authorisation and reporting.
            </p>
            <div className="pt-2">
              <Link
                href="/register"
                className="group inline-flex h-10 items-center gap-2 rounded-full bg-brand-orange px-5 text-xs sm:text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-orange-hover"
              >
                Try Time Module Free
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 9. EMERALD GREEN BAND (#22B573) — Improve Recruitment */}
      <section
        aria-labelledby="tour-recruitment-heading"
        className="w-full bg-[#22B573] text-white py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-center">
          <ScrollReveal direction="left" className="lg:col-span-6 space-y-4">
            <h2
              id="tour-recruitment-heading"
              className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white"
            >
              Improve Recruitment
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
              E-recruiting helps support your complete recruitment process, from
              posting the latest jobs on your website through to scheduling
              interviews and hiring your new starters.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-white/95">
              It connects you to leading free job boards, helps you capitalise on
              social media, and streamlines candidate selection, so you&apos;ll
              find the people you need faster and more effectively.
            </p>
          </ScrollReveal>
          <ScrollReveal direction="right" delay={120} className="lg:col-span-6">
            <RecruitmentPreview />
          </ScrollReveal>
        </div>
      </section>

      {/* 10. WHITE BAND — At a glance (golden puzzle hands medallion matching screenshot) */}
      <section
        aria-labelledby="tour-glance-heading"
        className="w-full bg-white text-brand-charcoal py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14 lg:items-center">
          <ScrollReveal direction="zoom" className="lg:col-span-5 flex justify-center">
            <div className="group relative w-64 h-64 sm:w-80 sm:h-80 md:w-[360px] md:h-[360px] lg:w-[410px] lg:h-[410px] xl:w-[440px] xl:h-[440px] rounded-full overflow-hidden shadow-2xl ring-[6px] ring-brand-charcoal/90 transition-all duration-500 hover:scale-[1.03] hover:shadow-[0_24px_60px_rgba(16,36,61,0.28)]">
              <Image
                src="/images/at-a-glance-puzzle.jpg"
                alt="Two hands joining glowing golden puzzle pieces symbolising unified HR"
                fill
                sizes="(max-width: 640px) 256px, (max-width: 768px) 320px, (max-width: 1024px) 360px, 440px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right" delay={100} className="lg:col-span-7 space-y-4">
            <h2
              id="tour-glance-heading"
              className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-brand-charcoal"
            >
              At a glance
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              Global HR enables you to support every aspect of your HR strategy,
              from recruitment and on-boarding right through to leave,
              attendance, talent, performance and reward. Unite, integrate and
              optimise all of your people processes and maximise the success of
              your employees.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              Global HR is a fully configurable and powerful HR and talent
              management system. Browser-based, deployed on-premises or in the
              cloud and integrated with payroll or stand-alone, it offers a
              range of modules to suit your every need.
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
              At the heart of the HR system is the ability to manage all of your
              key people information in one place, including:
            </p>

            <ul className="space-y-1.5 pl-5 list-disc marker:text-brand-blue text-xs sm:text-sm text-slate-700 leading-relaxed">
              {AT_A_GLANCE_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className="pt-4 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-brand-dark px-6 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-dark-hover"
              >
                Start 14-Day Free Trial
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/pricing-plan"
                className="inline-flex h-11 items-center rounded-full border border-slate-300 px-6 text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50"
              >
                View Pricing Plans
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
