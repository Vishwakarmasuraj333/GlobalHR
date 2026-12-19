"use client";

import * as React from "react";
import {
  Play,
  Pause,
  LayoutDashboard,
  Palmtree,
  Award,
  Clock,
  Briefcase,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

interface Chapter {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  icon: LucideIcon;
  accent: string;
  highlights: string[];
  metricLabel: string;
  metricValue: string;
}

const CHAPTERS: Chapter[] = [
  {
    id: "overview",
    title: "Executive Dashboard",
    subtitle: "All 40+ HR modules unified in one responsive cloud hub.",
    duration: "0:45",
    icon: LayoutDashboard,
    accent: "from-[#045089] to-[#23A7DF]",
    highlights: [
      "Live headcount & attendance status cards",
      "Instant one-click orange module tiles",
      "Role-tailored views for HR, managers & staff",
    ],
    metricLabel: "Active Modules",
    metricValue: "40+",
  },
  {
    id: "absence",
    title: "Absence & Holiday",
    subtitle: "Automated leave approvals, calendars & team cover alerts.",
    duration: "1:10",
    icon: Palmtree,
    accent: "from-[#E85D2A] to-[#F59E0B]",
    highlights: [
      "Self-service annual, sick & TOIL requests",
      "Bradford factor & clash detection built in",
      "Regional public holiday calendars synced",
    ],
    metricLabel: "Approval Speed",
    metricValue: "3× Faster",
  },
  {
    id: "performance",
    title: "Performance Reviews",
    subtitle: "Annual appraisals, 360° feedback & goal alignment.",
    duration: "1:05",
    icon: Award,
    accent: "from-[#0D82B8] to-[#23A7DF]",
    highlights: [
      "Guided prompts for managers & employees",
      "Competency frameworks linked to pay",
      "Live completion tracking dashboard",
    ],
    metricLabel: "Review Completion",
    metricValue: "94%",
  },
  {
    id: "time",
    title: "Time & Timesheets",
    subtitle: "Streamlined attendance, shifts, overtime & billing.",
    duration: "0:55",
    icon: Clock,
    accent: "from-[#1E293B] to-[#045089]",
    highlights: [
      "Biometric, desktop & mobile clock-ins",
      "One-click manager timesheet authorisation",
      "Payroll-ready overtime export reports",
    ],
    metricLabel: "Time Saved",
    metricValue: "6 hrs/wk",
  },
  {
    id: "recruitment",
    title: "Recruitment & ATS",
    subtitle: "From job posting to interview scheduling & onboarding.",
    duration: "1:00",
    icon: Briefcase,
    accent: "from-[#16915B] to-[#22B573]",
    highlights: [
      "Publish roles to free job boards & social",
      "Structured interview pipeline stages",
      "Convert hired candidates into employees",
    ],
    metricLabel: "Faster Hiring",
    metricValue: "42%",
  },
];

export function TourWalkthroughPlayer() {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % CHAPTERS.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [playing]);

  const chapter = CHAPTERS[activeIdx];
  const Icon = chapter.icon;

  return (
    <div className="mx-auto max-w-[920px] overflow-hidden rounded-2xl border border-slate-300/80 bg-[#14181D] shadow-2xl">
      {/* Main Interactive Screen Stage */}
      <div
        className={`relative bg-gradient-to-br ${chapter.accent} px-6 py-8 sm:px-10 sm:py-12 text-white transition-all duration-500`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_55%)]"
        />

        <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
          <div className="md:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-black/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Chapter {activeIdx + 1} of {CHAPTERS.length} · {chapter.duration}
              </span>
            </div>

            <h3 className="font-heading text-2xl sm:text-3xl font-bold leading-tight">
              {chapter.title}
            </h3>
            <p className="text-sm sm:text-base text-white/90 max-w-xl">
              {chapter.subtitle}
            </p>

            <ul className="pt-2 space-y-1.5 text-xs sm:text-sm text-white/95">
              {chapter.highlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-white/90" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 flex flex-col items-start md:items-center justify-center gap-4">
            <div className="w-full max-w-[200px] rounded-xl border border-white/25 bg-black/25 p-4 text-center backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-wider text-white/80 font-semibold">
                {chapter.metricLabel}
              </p>
              <p className="mt-1 font-heading text-3xl font-extrabold text-white">
                {chapter.metricValue}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause interactive walkthrough" : "Play interactive walkthrough"}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-xs sm:text-sm font-bold text-brand-charcoal shadow-lg transition-all duration-200 hover:scale-105 active:scale-95"
            >
              {playing ? (
                <>
                  <Pause className="h-4 w-4 fill-brand-dark text-brand-dark" />
                  Pause Tour
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-brand-orange-accent text-brand-orange-accent" />
                  Auto-Play Tour
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Chapter Selector Bar */}
      <div
        className="flex gap-1.5 overflow-x-auto bg-[#1B2026] p-2.5 sm:grid sm:grid-cols-5 sm:gap-2"
        role="tablist"
        aria-label="Product tour chapters"
      >
        {CHAPTERS.map((ch, idx) => {
          const ChIcon = ch.icon;
          const active = idx === activeIdx;
          return (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveIdx(idx);
                setPlaying(false);
              }}
              className={`group flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-left transition-all duration-200 ${
                active
                  ? "bg-brand-orange-accent text-white shadow-md"
                  : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <ChIcon
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
                aria-hidden="true"
              />
              <span className="text-[11px] font-semibold whitespace-nowrap sm:truncate">
                {ch.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
