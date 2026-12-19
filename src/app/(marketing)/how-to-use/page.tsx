import type { Metadata } from "next";
import Link from "next/link";
import { UserPlus, Settings, BarChart3, ShieldCheck, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/marketing/PageHero";
import { TrialSection } from "@/components/home/TrialSection";

export const metadata: Metadata = {
  title: "How to Use",
  description:
    "Step-by-step guide to launching your Global HR 14-day free trial and configuring your organisation.",
};

const STEPS = [
  {
    step: "01",
    icon: UserPlus,
    title: "Start Your Free 14-Day Trial",
    description:
      "Enter your name, work email, and company name using any free trial form on the homepage or registration page. No credit card required.",
    cta: { label: "Sign Up Now", href: "/register" },
  },
  {
    step: "02",
    icon: ShieldCheck,
    title: "Verify Email & Access Your Workspace",
    description:
      "Your unique organization workspace is created automatically with a 14-day trial window tracked in real time. Verify your email to activate full access.",
    cta: { label: "Web Login", href: "/login" },
  },
  {
    step: "03",
    icon: Settings,
    title: "Invite Your Team & Set Roles",
    description:
      "Assign appropriate access levels across HR Managers, Employees, Vendors, Support specialists, and Implementation Partners.",
    cta: { label: "Explore Tour", href: "/tour" },
  },
  {
    step: "04",
    icon: BarChart3,
    title: "Track Analytics & Manage Performance",
    description:
      "Use HR analytics, performance management, talent tools, and secure document storage to streamline everyday people operations.",
    cta: { label: "View Plans", href: "/pricing-plan" },
  },
];

export default function HowToUsePage() {
  return (
    <>
      <PageHero
        eyebrow="Getting Started Guide"
        title="How to Use Global HR"
        description="Get your organisation up and running in four simple steps."
        accent="charcoal"
      />

      <section className="py-16 bg-white">
        <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-white p-7 shadow-card flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-heading text-3xl font-extrabold text-brand-blue/30">
                        {item.step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-blue-light text-brand-dark">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h2 className="font-heading text-lg font-bold text-brand-charcoal">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      href={item.cta.href}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:text-brand-blue transition-colors"
                    >
                      {item.cta.label}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <TrialSection />
    </>
  );
}
