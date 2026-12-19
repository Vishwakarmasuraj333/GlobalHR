import Image from "next/image";
import {
  Clock,
  CheckSquare,
  CalendarClock,
  FileSpreadsheet,
  Timer,
  Users,
  BarChart3,
  UserCheck,
  Briefcase,
  Search,
  Star,
  Award,
  LayoutDashboard,
  FileText,
  CalendarDays,
  Palmtree,
  UserPlus,
  Bell,
  ShieldCheck,
  Settings,
  AlertCircle,
  Plane,
  ClipboardCheck,
  Mail,
} from "lucide-react";

function MiniWindowChrome({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-200 bg-[#F4F6F8] px-3 py-2">
      <div className="flex items-center gap-2">
        <Image
          src="/images/global-hr-logo.png"
          alt="Global HR"
          width={56}
          height={22}
          className="h-4 w-auto object-contain"
        />
        <span className="hidden sm:inline-block h-3 w-px bg-slate-300" />
        <span className="hidden sm:inline-block text-[10px] font-semibold text-slate-600">
          {title}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#E85D2A]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#23A7DF]" />
      </div>
    </div>
  );
}

export function SmartDashboardPreview() {
  const tiles = [
    { icon: LayoutDashboard, label: "Dashboard" },
    { icon: Users, label: "Employees" },
    { icon: Clock, label: "Attendance" },
    { icon: FileSpreadsheet, label: "Timesheets" },
    { icon: CalendarDays, label: "Leave" },
    { icon: Award, label: "Performance" },
    { icon: UserPlus, label: "Recruitment" },
    { icon: Palmtree, label: "Holidays" },
    { icon: FileText, label: "Policies" },
    { icon: Bell, label: "Notices" },
    { icon: Settings, label: "Settings" },
    { icon: ShieldCheck, label: "Security" },
  ];

  return (
    <div className="w-full max-w-[500px] mx-auto rounded-lg border border-slate-200 bg-white shadow-xl overflow-hidden text-brand-charcoal transition-transform duration-300 hover:-translate-y-1 hover:shadow-2xl">
      <MiniWindowChrome title="Global HR — Central Dashboard" />
      <div className="p-3.5 sm:p-4 bg-[#EEF1F4]">
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.label}
                className="group/tile flex flex-col items-center justify-center rounded-sm bg-gradient-to-br from-[#F05A28] to-[#D44115] px-1.5 py-3 text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:brightness-105"
              >
                <Icon
                  className="h-4 w-4 mb-1 transition-transform duration-200 group-hover/tile:scale-110"
                  strokeWidth={1.9}
                />
                <span className="text-[9.5px] font-semibold text-center leading-tight">
                  {t.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function AbsenceHolidayPreview() {
  const tiles = [
    { icon: CalendarDays, label: "Leave Calendar" },
    { icon: Palmtree, label: "Holiday Rules" },
    { icon: Plane, label: "Annual Leave" },
    { icon: AlertCircle, label: "Sick Absence" },
    { icon: ClipboardCheck, label: "Approvals" },
    { icon: Mail, label: "Alerts & Emails" },
    { icon: Users, label: "Team Cover" },
    { icon: BarChart3, label: "TOIL Balances" },
  ];

  return (
    <div className="w-full max-w-[500px] mx-auto rounded-lg border border-white/75 bg-white shadow-2xl overflow-hidden text-brand-charcoal transition-transform duration-300 hover:-translate-y-1">
      <MiniWindowChrome title="Absence & Holiday Manager" />
      <div className="p-3.5 sm:p-4 bg-[#F1F3F5]">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.label}
                className="group/tile flex flex-col items-center justify-center rounded-sm bg-gradient-to-br from-[#F05A28] to-[#D44115] px-1.5 py-3.5 text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <Icon
                  className="h-4 w-4 mb-1.5 transition-transform duration-200 group-hover/tile:scale-110"
                  strokeWidth={1.9}
                />
                <span className="text-[9.5px] font-semibold text-center leading-tight">
                  {t.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between rounded border border-slate-200 bg-white px-3 py-2 text-[10px]">
          <span className="font-semibold text-slate-600">Team Availability Today</span>
          <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            94% Present
          </span>
        </div>
      </div>
    </div>
  );
}

export function PerformanceReviewPreview() {
  const rows = [
    { name: "Hannah Brooks", role: "Product Lead", score: 94, status: "Completed" },
    { name: "Daniel Carter", role: "Senior Engineer", score: 88, status: "In Review" },
    { name: "Priya Nair", role: "People Partner", score: 96, status: "Approved" },
    { name: "Liam O'Connor", role: "Account Exec", score: 82, status: "Self-Eval" },
  ];

  return (
    <div className="w-full max-w-[490px] mx-auto rounded-lg border border-white/70 bg-white shadow-2xl overflow-hidden text-brand-charcoal">
      <MiniWindowChrome title="Performance Management" />

      {/* Orange module bar matching Global HR app UI */}
      <div className="bg-gradient-to-r from-[#E85D2A] to-[#F27121] px-3.5 py-2 flex items-center justify-between text-white">
        <div className="flex items-center gap-2 text-[10px] font-semibold">
          <Award className="h-3.5 w-3.5" />
          <span>Annual Appraisals &amp; 360° Reviews</span>
        </div>
        <span className="rounded bg-white/20 px-2 py-0.5 text-[9px] font-bold">
          FY 2026
        </span>
      </div>

      <div className="p-3.5 space-y-3 bg-slate-50/70">
        {/* Mini KPI strip */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Completion", value: "91%", bar: "bg-brand-blue" },
            { label: "Avg Rating", value: "4.4/5", bar: "bg-emerald-500" },
            { label: "Goals Aligned", value: "96%", bar: "bg-brand-orange" },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded border border-slate-200 bg-white p-2 shadow-sm"
            >
              <p className="text-[9px] font-medium text-slate-500">{k.label}</p>
              <p className="text-sm font-extrabold text-brand-dark leading-tight">
                {k.value}
              </p>
              <div className="mt-1.5 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className={`h-full w-11/12 ${k.bar}`} />
              </div>
            </div>
          ))}
        </div>

        {/* Review table */}
        <div className="rounded border border-slate-200 bg-white overflow-hidden">
          <div className="grid grid-cols-[1.5fr_1fr_0.6fr_0.9fr] bg-slate-100 px-2.5 py-1.5 text-[9px] font-bold uppercase text-slate-500">
            <span>Employee</span>
            <span>Role</span>
            <span className="text-center">Score</span>
            <span className="text-right">Stage</span>
          </div>
          <div className="divide-y divide-slate-100 text-[10px]">
            {rows.map((r) => (
              <div
                key={r.name}
                className="grid grid-cols-[1.5fr_1fr_0.6fr_0.9fr] items-center px-2.5 py-1.5"
              >
                <span className="font-semibold text-brand-charcoal truncate">
                  {r.name}
                </span>
                <span className="text-slate-500 truncate">{r.role}</span>
                <span className="text-center font-bold text-brand-dark inline-flex items-center justify-center gap-0.5">
                  <Star className="h-2.5 w-2.5 text-brand-orange fill-brand-orange" />
                  {r.score}%
                </span>
                <span className="text-right">
                  <span
                    className={`inline-block rounded-full px-1.5 py-0.5 text-[8.5px] font-semibold ${
                      r.status === "Approved" || r.status === "Completed"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-sky-100 text-sky-800"
                    }`}
                  >
                    {r.status}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TimeTrackingPreview() {
  const tiles = [
    { icon: Clock, label: "My Timesheet" },
    { icon: CheckSquare, label: "Approvals" },
    { icon: Timer, label: "Clock In / Out" },
    { icon: CalendarClock, label: "Shift Roster" },
    { icon: FileSpreadsheet, label: "Overtime Logs" },
    { icon: Users, label: "Team Hours" },
    { icon: BarChart3, label: "Billable Report" },
    { icon: UserCheck, label: "Holiday Sync" },
  ];

  return (
    <div className="w-full max-w-[490px] mx-auto rounded-lg border border-slate-200 bg-white shadow-xl overflow-hidden text-brand-charcoal">
      <MiniWindowChrome title="Time & Attendance Module" />

      <div className="p-4 bg-[#F1F3F5]">
        {/* Signature orange tile grid matching screenshot */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.label}
                className="flex flex-col items-center justify-center rounded-sm bg-gradient-to-br from-[#F05A28] to-[#D94318] px-2 py-4 text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5"
              >
                <Icon className="h-5 w-5 mb-1.5" strokeWidth={1.9} />
                <span className="text-[10px] font-semibold text-center leading-tight">
                  {t.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom quick weekly bar */}
        <div className="mt-3 rounded border border-slate-200 bg-white px-3 py-2 flex items-center justify-between text-[10px]">
          <span className="font-semibold text-slate-600">
            Weekly Logged Hours
          </span>
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-24 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full w-4/5 rounded-full bg-brand-blue" />
            </div>
            <span className="font-bold text-brand-dark">38.5 / 40h</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RecruitmentPreview() {
  const candidates = [
    { name: "Olivia Bennett", role: "HR Analyst", stage: "Final Interview", match: "95%" },
    { name: "Marcus Reid", role: "DevOps Engineer", stage: "Offer Sent", match: "92%" },
    { name: "Aisha Rahman", role: "UX Designer", stage: "Shortlisted", match: "89%" },
    { name: "Noah Fischer", role: "Payroll Specialist", stage: "Screening", match: "84%" },
  ];

  return (
    <div className="w-full max-w-[490px] mx-auto rounded-lg border border-white/70 bg-white shadow-2xl overflow-hidden text-brand-charcoal">
      <MiniWindowChrome title="Recruitment & ATS Pipeline" />

      <div className="bg-slate-50 border-b border-slate-200 px-3.5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-brand-dark">
          <Briefcase className="h-3.5 w-3.5 text-[#E85D2A]" />
          <span>Active Vacancies (14)</span>
        </div>
        <div className="flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[9px] text-slate-400">
          <Search className="h-2.5 w-2.5" />
          <span>Filter applicants...</span>
        </div>
      </div>

      <div className="p-3.5 space-y-2.5 bg-white">
        {/* Funnel stage pills */}
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {[
            { label: "Applied", count: "128", cls: "bg-slate-100 text-slate-700" },
            { label: "Shortlist", count: "34", cls: "bg-sky-50 text-brand-dark" },
            { label: "Interview", count: "12", cls: "bg-amber-50 text-amber-800" },
            { label: "Offers", count: "4", cls: "bg-emerald-50 text-emerald-800" },
          ].map((s) => (
            <div key={s.label} className={`rounded py-1.5 px-1 ${s.cls}`}>
              <p className="text-xs font-extrabold leading-none">{s.count}</p>
              <p className="text-[8.5px] font-medium mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Candidate table */}
        <div className="rounded border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-[1.4fr_1fr_1.1fr_0.5fr] bg-slate-50 px-2.5 py-1.5 text-[9px] font-bold uppercase text-slate-500">
            <span>Candidate</span>
            <span>Vacancy</span>
            <span>Stage</span>
            <span className="text-right">Fit</span>
          </div>
          <div className="divide-y divide-slate-100 text-[10px]">
            {candidates.map((c) => (
              <div
                key={c.name}
                className="grid grid-cols-[1.4fr_1fr_1.1fr_0.5fr] items-center px-2.5 py-1.5"
              >
                <span className="font-semibold text-brand-charcoal truncate">
                  {c.name}
                </span>
                <span className="text-slate-500 truncate">{c.role}</span>
                <span>
                  <span className="inline-block rounded-full bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-[8.5px] font-semibold">
                    {c.stage}
                  </span>
                </span>
                <span className="text-right font-bold text-brand-dark">
                  {c.match}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
