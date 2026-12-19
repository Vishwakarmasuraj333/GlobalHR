import Image from "next/image";
import {
  MapPin,
  BarChart3,
  TrendingUp,
  UserPlus,
  Clock,
  Users,
  ShieldCheck,
  Award,
  FileText,
  CalendarDays,
} from "lucide-react";

function OrangeTileScreen({ compact = false }: { compact?: boolean }) {
  const tiles = [
    { icon: MapPin, label: "Attendance" },
    { icon: Award, label: "Performance" },
    { icon: TrendingUp, label: "Goals" },
    { icon: UserPlus, label: "Recruitment" },
    { icon: Clock, label: "Leave Mgmt" },
    { icon: Users, label: "Directory" },
  ];

  return (
    <div className="relative h-full w-full bg-white text-slate-800 overflow-hidden flex flex-col">
      {/* Mini app header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <Image
            src="/images/global-hr-logo.png"
            alt="Global HR"
            width={44}
            height={18}
            className="h-3.5 w-auto object-contain"
          />
        </div>
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-6 rounded-full bg-brand-blue/40" />
          <span className="h-1.5 w-6 rounded-full bg-amber-400/60" />
          <span className="h-1.5 w-4 rounded-full bg-slate-300" />
        </div>
      </div>

      {/* Top mini analytics chart strip */}
      {!compact && (
        <div className="grid grid-cols-3 gap-1.5 px-2.5 py-2 bg-slate-50/70 border-b border-slate-100">
          <div className="rounded bg-white p-1.5 shadow-sm border border-slate-100">
            <div className="flex items-end gap-0.5 h-5">
              {[45, 70, 55, 85, 60, 95].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="flex-1 rounded-t-sm bg-brand-blue"
                />
              ))}
            </div>
          </div>
          <div className="rounded bg-white p-1.5 shadow-sm border border-slate-100">
            <div className="flex items-end gap-0.5 h-5">
              {[35, 50, 68, 72, 88, 92].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="flex-1 rounded-t-sm bg-emerald-500"
                />
              ))}
            </div>
          </div>
          <div className="rounded bg-white p-1.5 shadow-sm border border-slate-100">
            <div className="flex items-end gap-0.5 h-5">
              {[80, 65, 90, 75, 60, 85].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="flex-1 rounded-t-sm bg-amber-500"
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Signature orange tile grid matching screenshot */}
      <div
        className={`flex-1 bg-[#EAECEF] p-2 grid ${
          compact ? "grid-cols-2 gap-1.5" : "grid-cols-3 gap-1.5"
        }`}
      >
        {tiles.slice(0, compact ? 4 : 6).map((tile) => {
          const Icon = tile.icon;
          return (
            <div
              key={tile.label}
              className="flex flex-col items-center justify-center rounded-sm bg-gradient-to-br from-[#F05A28] to-[#D94318] p-1.5 text-white shadow-sm"
            >
              <Icon className={compact ? "h-3 w-3 mb-0.5" : "h-3.5 w-3.5 mb-0.5"} />
              <span
                className={`${
                  compact ? "text-[5.5px]" : "text-[6.5px]"
                } font-semibold tracking-tight leading-none text-center`}
              >
                {tile.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BlueAnalyticsScreen({ compact = false }: { compact?: boolean }) {
  const modules = [
    { icon: Users, label: "Headcount", value: "248", color: "bg-brand-blue" },
    { icon: BarChart3, label: "Reviews", value: "94%", color: "bg-brand-dark" },
    { icon: CalendarDays, label: "Leave", value: "12", color: "bg-sky-600" },
    { icon: FileText, label: "Policies", value: "36", color: "bg-indigo-600" },
  ];

  return (
    <div className="relative h-full w-full bg-white text-slate-800 overflow-hidden flex flex-col">
      {/* Mini app top bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-2.5 py-1.5">
        <Image
          src="/images/global-hr-logo.png"
          alt="Global HR"
          width={44}
          height={18}
          className="h-3.5 w-auto object-contain"
        />
        <div className="flex items-center gap-1">
          <ShieldCheck className="h-2.5 w-2.5 text-brand-dark" />
          <span className="text-[6px] font-semibold text-brand-dark">
            Enterprise HR
          </span>
        </div>
      </div>

      {/* Blue banner bar */}
      <div className="bg-brand-dark px-2.5 py-1.5 text-white flex items-center justify-between">
        <span className="text-[6.5px] font-semibold">
          Employee Insights &amp; Reports
        </span>
        <span className="rounded bg-brand-blue px-1.5 py-0.5 text-[5px] font-bold">
          LIVE
        </span>
      </div>

      {/* KPI cards */}
      <div
        className={`grid ${
          compact ? "grid-cols-2" : "grid-cols-4"
        } gap-1.5 p-2 bg-slate-50`}
      >
        {modules.slice(0, compact ? 2 : 4).map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="rounded border border-slate-200 bg-white p-1.5 text-center shadow-sm"
            >
              <div
                className={`mx-auto mb-1 flex h-4 w-4 items-center justify-center rounded-full ${m.color} text-white`}
              >
                <Icon className="h-2.5 w-2.5" />
              </div>
              <div className="text-[7px] font-bold text-slate-800 leading-none">
                {m.value}
              </div>
              <div className="text-[5px] text-slate-500 mt-0.5">{m.label}</div>
            </div>
          );
        })}
      </div>

      {/* Progress / reporting table rows */}
      <div className="flex-1 px-2 py-1.5 space-y-1.5 bg-white">
        {["Talent Pipeline", "Annual Appraisals", "Compliance Docs"].map(
          (row, idx) => (
            <div key={row} className="space-y-0.5">
              <div className="flex items-center justify-between text-[5.5px] font-semibold text-slate-600">
                <span>{row}</span>
                <span className="text-brand-dark">{[88, 94, 100][idx]}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    idx === 2 ? "bg-emerald-500" : idx === 1 ? "bg-brand-dark" : "bg-brand-blue"
                  }`}
                  style={{ width: `${[88, 94, 100][idx]}%` }}
                />
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

/**
 * Multi-device mockup (iMac desktop, MacBook laptop, iPhone) rendered in pure CSS/React
 * so screens are razor-sharp on Retina displays and display authentic Global HR branding.
 */
export function DeviceMockup({ variant }: { variant: "orange" | "blue" }) {
  const Screen = variant === "orange" ? OrangeTileScreen : BlueAnalyticsScreen;

  return (
    <div
      className="relative mx-auto w-full max-w-[490px] pt-2 pb-4 select-none"
      aria-label={
        variant === "orange"
          ? "Global HR orange tile dashboard shown on desktop, laptop, and mobile devices"
          : "Global HR analytics and reporting dashboard shown on desktop, laptop, and mobile devices"
      }
    >
      {/* iMac Desktop Frame */}
      <div className="relative mx-auto w-[86%] sm:w-[80%]">
        <div className="rounded-t-xl border-[8px] border-[#1A1D20] bg-[#1A1D20] shadow-2xl">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-white">
            <Screen />
            <div className="device-screen-glare pointer-events-none absolute inset-0" />
          </div>
        </div>
        {/* Silver chin */}
        <div className="flex h-7 items-center justify-center rounded-b-xl bg-gradient-to-b from-[#E5E7EB] to-[#CBD5E1] shadow-md">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400/70" />
        </div>
        {/* Stand */}
        <div className="mx-auto h-7 w-16 bg-gradient-to-b from-[#CBD5E1] via-[#E5E7EB] to-[#94A3B8] shadow-inner" />
        <div className="mx-auto h-2 w-28 rounded-t-md bg-gradient-to-r from-[#94A3B8] via-[#E5E7EB] to-[#94A3B8] shadow" />
      </div>

      {/* MacBook Laptop overlapping bottom-right */}
      <div className="absolute -bottom-0 right-0 w-[52%] sm:w-[50%] z-10">
        <div className="rounded-t-lg border-[5px] border-[#1F2428] bg-[#1F2428] shadow-2xl">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1px] bg-white">
            <Screen />
            <div className="device-screen-glare pointer-events-none absolute inset-0" />
          </div>
        </div>
        <div className="relative -mx-[6%] h-2.5 rounded-b-lg bg-gradient-to-b from-[#E2E8F0] to-[#94A3B8] shadow-md">
          <div className="mx-auto h-1 w-10 rounded-b bg-slate-400/70" />
        </div>
      </div>

      {/* Smartphone overlapping bottom-left */}
      <div className="absolute bottom-0 left-1 sm:left-3 w-[19%] sm:w-[17%] z-20">
        <div className="rounded-[14px] border-[4px] border-[#181B1E] bg-[#181B1E] shadow-2xl">
          <div className="mx-auto mb-1 h-0.5 w-5 rounded-full bg-slate-600" />
          <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[4px] bg-white">
            <Screen compact />
            <div className="device-screen-glare pointer-events-none absolute inset-0" />
          </div>
          <div className="mx-auto mt-1 h-2.5 w-2.5 rounded-full border border-slate-600" />
        </div>
      </div>
    </div>
  );
}
