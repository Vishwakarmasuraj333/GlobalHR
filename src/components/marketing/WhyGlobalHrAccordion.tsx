"use client";

import * as React from "react";
import {
  Award,
  Layers,
  SlidersHorizontal,
  ShieldCheck,
  PlugZap,
  Sparkles,
  Plus,
  Minus,
  type LucideIcon,
} from "lucide-react";

type WhyIconName =
  | "Award"
  | "Layers"
  | "SlidersHorizontal"
  | "ShieldCheck"
  | "PlugZap"
  | "Sparkles";

export interface WhyItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  icon: WhyIconName;
}

const ICON_MAP: Record<WhyIconName, LucideIcon> = {
  Award,
  Layers,
  SlidersHorizontal,
  ShieldCheck,
  PlugZap,
  Sparkles,
};

const WHY_ITEMS: WhyItem[] = [
  {
    id: "quality",
    title: "Quality",
    summary: "48-hour SLA & dedicated specialist access",
    description:
      "We believe that the quality of the service our clients receive is a key ingredient of our overall offering. The quality of service begins with the stability and reliability of our software solutions and continues through to our consultancy and our helpdesk. We guarantee a 48 hour response time to our customers' queries and access to a second level specialist. Our extremely high level of customer retention and satisfaction are a testament to our commitment to our top quality service.",
    icon: "Award",
  },
  {
    id: "completeness",
    title: "Completeness",
    summary: "40+ integrated modules under one roof",
    description:
      "From recruitment and onboarding right through to attendance, timesheets, leave management, performance appraisals, expenses, and HR analytics, Global HR brings every core workflow together in one cohesive platform — eliminating disconnected spreadsheets and duplicate data entry.",
    icon: "Layers",
  },
  {
    id: "customisation",
    title: "Customisation",
    summary: "Tailored workflows, policies & branding",
    description:
      "Every organisation operates differently. Configure approval chains, leave policies, terminology, roles, and branding elements so Global HR adapts naturally to your internal structure and continues scaling smoothly as your business grows.",
    icon: "SlidersHorizontal",
  },
  {
    id: "security-and-uptime",
    title: "Security and Uptime",
    summary: "Role-based access & reliable cloud hosting",
    description:
      "Built for enterprise peace of mind with encrypted connections, server-enforced role-based access control, comprehensive audit logging, and dependable cloud infrastructure — keeping sensitive employee records protected and accessible whenever your team needs them.",
    icon: "ShieldCheck",
  },
  {
    id: "integration",
    title: "Integration",
    summary: "Works seamlessly with devices & payroll",
    description:
      "Connect effortlessly with biometric attendance terminals, email notification gateways, payroll-ready exports, and bulk CSV/Excel imports so Global HR fits cleanly into the operational and finance tools your teams already trust.",
    icon: "PlugZap",
  },
  {
    id: "simplicity",
    title: "Simplicity",
    summary: "Clean, intuitive UX on every screen",
    description:
      "Designed with clear, approachable interfaces for both HR specialists and everyday employees. Self-service access across desktop, tablet, and mobile cuts onboarding time and keeps adoption high across your entire workforce.",
    icon: "Sparkles",
  },
];

export function WhyGlobalHrAccordion() {
  const [openId, setOpenId] = React.useState<string>("quality");

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? "" : id));
  };

  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
      {WHY_ITEMS.map((item) => {
        const isOpen = openId === item.id;
        const Icon = ICON_MAP[item.icon];
        const panelId = `why-panel-${item.id}`;
        const triggerId = `why-trigger-${item.id}`;

        return (
          <div key={item.id} className="transition-colors">
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
              className={`flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-blue ${
                isOpen
                  ? "bg-brand-blue-light/55"
                  : "bg-white hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isOpen
                      ? "bg-brand-dark text-white"
                      : "bg-brand-blue-light text-brand-dark"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span
                    className={`block font-heading text-sm sm:text-base font-bold transition-colors ${
                      isOpen ? "text-brand-dark" : "text-brand-charcoal"
                    }`}
                  >
                    {item.title}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">
                    {item.summary}
                  </span>
                </div>
              </div>

              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isOpen
                    ? "border-brand-dark bg-brand-dark text-white"
                    : "border-slate-300 text-slate-500"
                }`}
                aria-hidden="true"
              >
                {isOpen ? (
                  <Minus className="h-3.5 w-3.5" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-slate-100 bg-white px-5 py-6 sm:px-8 sm:py-8 text-center">
                  <h3 className="font-heading text-xl sm:text-2xl font-semibold text-brand-charcoal">
                    {item.title}
                  </h3>
                  <p className="mx-auto mt-3 max-w-3xl text-sm sm:text-[15px] leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
