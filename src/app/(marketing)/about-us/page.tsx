import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Target,
  SlidersHorizontal,
  GraduationCap,
  Lightbulb,
  Smile,
  HeartHandshake,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { TrialSection } from "@/components/home/TrialSection";
import { WhyGlobalHrAccordion } from "@/components/marketing/WhyGlobalHrAccordion";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
  title: "Who We Are — About Global HR",
  description:
    "Discover what makes Global HR special, our HR philosophy, and why organisations worldwide trust our cloud-based HR software platform.",
};

interface BeliefItem {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const BELIEFS: BeliefItem[] = [
  {
    id: "strategic",
    title: "HR Should Be a Strategic Part of Business",
    description:
      "HR has the power to solve or improve 80% of business issues. That's why we believe HR professionals should be considered strategic business partners, instead of disconnected paper-pushers.",
    icon: Target,
  },
  {
    id: "flexible",
    title: "HR Should Be Flexible",
    description:
      "We believe HR processes should be flexible enough to cater for the demands of an ever-growing workforce — and that means scalable technology designed for a modern age of mobile technology.",
    icon: SlidersHorizontal,
  },
  {
    id: "expert-led",
    title: "HR Should Be Expert-Led",
    description:
      "Human Resources is constantly buffeted with red tape and legislation changes. In our experience, the best HR professionals are those who continue to develop their industry knowledge and expertise.",
    icon: GraduationCap,
  },
  {
    id: "resourceful",
    title: "HR Should Be Resourceful",
    description:
      "Great HR departments should be a company resource — not a drain on company resources. That's why we developed our HR software to be affordable and easy-to-use, with no need for internal IT support.",
    icon: Lightbulb,
  },
  {
    id: "fun",
    title: "HR Should Be Fun",
    description:
      "Many people see Human Resources as a dull, admin-heavy industry. We think otherwise. Just because HR professionals have a tough job to do, why shouldn't they find a way to have fun doing it?",
    icon: Smile,
  },
  {
    id: "people-focused",
    title: "HR Should Be People-Focused",
    description:
      "Human Resources would not exist if your company did not employ people. That's why we believe HR should focus less on time-consuming paperwork, and focus more on the people that make your company tick.",
    icon: HeartHandshake,
  },
];

export default function AboutUsPage() {
  return (
    <div className="w-full overflow-x-hidden">
      {/* 1. HERO BANNER — Matching globalhruk.com/about-us customer happiness theme */}
      <section
        aria-labelledby="about-hero-heading"
        className="relative w-full overflow-hidden bg-[#6F6C67] text-white min-h-[340px] sm:min-h-[400px] lg:min-h-[440px] flex items-center"
      >
        <Image
          src="/images/about-hero.jpg"
          alt="Hand holding a warm yellow smiling card in a clean minimalist studio"
          fill
          priority
          sizes="100vw"
          className="object-cover object-left"
        />

        {/* Smooth overlay ensuring crisp text contrast on both mobile and desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/55 md:bg-gradient-to-r md:from-black/15 md:via-[#3E3D3A]/55 md:to-[#2C2C2A]/82"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1170px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="md:ml-auto md:max-w-lg lg:max-w-xl text-center md:text-left">
            <span className="animate-hero-down inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-white/95 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              Who We Are
            </span>

            <h1
              id="about-hero-heading"
              className="animate-hero-up anim-delay-1 mt-4 font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.16] drop-shadow-sm"
            >
              We strive to make our customers happy
            </h1>

            <p className="animate-hero-up anim-delay-2 mt-3.5 text-sm sm:text-base lg:text-lg text-white/90 leading-relaxed drop-shadow-sm">
              As a team we have a long track record of delivering successful HR
              solutions on an international basis.
            </p>

            <div className="animate-hero-up anim-delay-3 mt-7 flex flex-col sm:flex-row items-center md:items-start justify-center md:justify-start gap-3">
              <Link
                href="/showcase"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-brand-dark px-6 text-sm font-semibold text-white shadow-lg shadow-black/20 hover:bg-brand-dark-hover transition-colors"
              >
                Explore Showcase
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-full border border-white/35 bg-white/15 px-6 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
              >
                Reach Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHAT MAKES US SPECIAL? */}
      <section
        aria-labelledby="about-special-heading"
        className="w-full bg-white py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-center">
            {/* Left Copy */}
            <ScrollReveal direction="left" className="lg:col-span-6 space-y-4">
              <span className="inline-block rounded-full bg-brand-blue-light px-3 py-1 text-xs font-semibold text-brand-dark">
                Our Story
              </span>
              <h2
                id="about-special-heading"
                className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-brand-charcoal"
              >
                What Makes Us Special?
              </h2>

              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                Global HR is a software company specialising in business
                applications for Human Resources Management (HRM). Our platforms
                are delivered exclusively via the Internet (SaaS) and are
                designed for companies of all sizes.
              </p>

              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700 font-medium border-l-4 border-brand-blue pl-4 py-1 bg-brand-blue-light/40 rounded-r-lg">
                We&apos;ve always believed that our competitors could never
                emulate the passion we have for our business and the fact that
                we only care about one thing: client satisfaction.
              </p>

              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                Our employees work in what we call a &ldquo;Culture of
                Innovation.&rdquo; This incredibly creative approach to working
                has brought us some of the best ideas we&apos;ve ever seen, and
                we&apos;re proud of what we&apos;ve built. It all started with
                our company philosophy, which is clearly outlined in our
                employee handbook.
              </p>

              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                As a team we have a long track record of delivering successful
                HR solutions on an international basis; first as client/server,
                then across the web, and now from the Cloud. We&apos;ve worked
                with companies across every business sector and of every size,
                including some of the world&apos;s largest and most demanding
                organisations.
              </p>
            </ScrollReveal>

            {/* Right Innovation Image */}
            <ScrollReveal direction="right" delay={140} className="lg:col-span-6">
              <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-elevated aspect-[4/3]">
                <Image
                  src="/images/about-innovation.jpg"
                  alt="Executive holding a glowing lightbulb containing metallic gears representing Culture of Innovation"
                  fill
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl border border-white/20 bg-black/45 px-4 py-2.5 text-white backdrop-blur-md">
                  <span className="text-xs sm:text-sm font-semibold">
                    Culture of Innovation
                  </span>
                  <span className="rounded-full bg-brand-orange px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-950">
                    Cloud SaaS
                  </span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 3. WHAT WE THINK — 6 HR Philosophy Beliefs */}
      <section
        aria-labelledby="about-think-heading"
        className="w-full border-y border-slate-200/80 bg-[#ECEFF2] py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-dark shadow-sm border border-slate-200/80">
              Our Philosophy
            </span>
            <h2
              id="about-think-heading"
              className="mt-3 font-heading text-2xl sm:text-3xl font-bold tracking-tight text-brand-charcoal"
            >
              What We Think
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Six principles that shape every feature we design and every client
              partnership we build.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
            {BELIEFS.map((belief, idx) => {
              const Icon = belief.icon;
              return (
                <ScrollReveal
                  key={belief.id}
                  direction={idx % 2 === 0 ? "left" : "right"}
                  delay={Math.floor(idx / 2) * 90}
                >
                <article
                  className="group h-full flex items-start gap-4 sm:gap-5 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue/45 hover:shadow-elevated"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-dark text-white shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-brand-blue">
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading text-xs sm:text-[13px] font-bold uppercase tracking-wide text-brand-charcoal leading-snug">
                      {belief.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {belief.description}
                    </p>
                  </div>
                </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. WHY GLOBAL HR — Interactive 6-Pillar Accordion */}
      <section
        aria-labelledby="about-why-heading"
        className="w-full bg-white py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center mb-10 sm:mb-12">
            <span className="inline-block rounded-full bg-brand-blue-light px-3 py-1 text-xs font-semibold text-brand-dark">
              Platform Strengths
            </span>
            <h2
              id="about-why-heading"
              className="mt-3 font-heading text-2xl sm:text-3xl font-bold tracking-tight text-brand-charcoal"
            >
              Why Global HR
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Global HR is a web-based platform that manages employee data and
              the main processes they are involved in. It stores personal data,
              roles, and competencies — providing the necessary features to
              handle performance evaluations and corporate learning management.
            </p>
          </div>

          <ScrollReveal direction="up" delay={100} className="mx-auto max-w-4xl">
            <WhyGlobalHrAccordion />
          </ScrollReveal>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/tour"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-brand-blue px-6 text-sm font-semibold text-white hover:bg-brand-blue-hover transition-colors"
            >
              Take the Product Tour
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing-plan"
              className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-full border border-slate-300 px-6 text-sm font-semibold text-brand-charcoal hover:bg-slate-50 transition-colors"
            >
              View Pricing Plans
            </Link>
          </div>
        </div>
      </section>

      {/* 5. FREE TRIAL CTA */}
      <TrialSection />
    </div>
  );
}
