"use client";

import * as React from "react";

export interface MonthlyBucket {
  label: string;
  count: number;
}

export function BarTrendChart({
  title,
  subtitle,
  data,
  accentColor = "#2563EB",
  emptyLabel = "No historical records available yet.",
}: {
  title: string;
  subtitle: string;
  data: MonthlyBucket[];
  accentColor?: string;
  emptyLabel?: string;
}) {
  const maxVal = Math.max(...data.map((d) => d.count), 0);
  const total = data.reduce((acc, d) => acc + d.count, 0);
  const avg = data.length > 0 ? total / data.length : 0;
  const peakIdx = data.reduce(
    (best, cur, idx) => (cur.count > (data[best]?.count ?? -1) ? idx : best),
    0
  );
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);
  const activeIdx = hoveredIdx !== null ? hoveredIdx : peakIdx;
  const avgPct = maxVal > 0 ? Math.min(92, Math.max(8, (avg / maxVal) * 100)) : 0;

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(11,31,58,0.04)] flex flex-col card-elevate">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-[#172B45]">{title}</h3>
          <p className="text-[11px] text-[#64748B] mt-0.5">{subtitle}</p>
        </div>
        <span className="rounded-full bg-[#F5F7FB] border border-[#E2E8F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#172B45] tabular-nums shrink-0">
          {total} total
        </span>
      </div>

      {total === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F5F7FB]/50 text-xs text-[#64748B]">
          {emptyLabel}
        </div>
      ) : (
        <div className="mt-auto">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-2xl font-extrabold tracking-tight text-[#172B45] tabular-nums">
              {total}
            </span>
            <span className="text-[11px] font-medium text-[#64748B]">
              Avg {avg.toFixed(1)} / month
            </span>
          </div>

          <div className="relative h-44 pt-7 pb-1">
            {/* Dashed average line */}
            <div
              className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-[#CBD5E1] z-10 flex items-center"
              style={{ bottom: `calc(${avgPct * 0.72}% + 8px)` }}
            >
              <span className="rounded bg-[#0B1F3A] px-1.5 py-0.5 text-[9px] font-bold text-white tabular-nums -mt-2.5">
                Avg {avg.toFixed(1)}
              </span>
            </div>

            {/* Pill-rounded track bars */}
            <div className="grid grid-cols-6 gap-2.5 h-full items-end">
              {data.map((bucket, idx) => {
                const heightPct =
                  maxVal > 0
                    ? Math.max((bucket.count / maxVal) * 100, bucket.count > 0 ? 14 : 0)
                    : 0;
                const isActive = idx === activeIdx && bucket.count > 0;
                return (
                  <div
                    key={bucket.label}
                    className="relative flex flex-col items-center justify-end h-full group cursor-default"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    {/* Track capsule */}
                    <div className="relative w-full max-w-[38px] h-full rounded-xl bg-[#F1F5F9] overflow-hidden flex items-end">
                      <div
                        role="img"
                        aria-label={`${bucket.label}: ${bucket.count}`}
                        className="w-full rounded-xl transition-all duration-300"
                        style={{
                          height: `${heightPct}%`,
                          minHeight: bucket.count > 0 ? "8px" : "0px",
                          backgroundColor: isActive
                            ? accentColor
                            : bucket.count > 0
                              ? "#CBD5E1"
                              : "transparent",
                        }}
                      />
                    </div>
                    {/* Floating dark navy value pill on active/hovered bar */}
                    {isActive && (
                      <span
                        className="absolute -top-6 rounded-md bg-[#0B1F3A] px-2 py-0.5 text-[10px] font-bold text-white shadow-sm tabular-nums whitespace-nowrap z-20 animate-fade-in"
                      >
                        {bucket.count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-6 gap-2.5 pt-2.5 border-t border-[#F1F5F9]">
            {data.map((bucket, idx) => (
              <span
                key={bucket.label}
                className={`text-center text-[11px] truncate ${
                  idx === activeIdx && bucket.count > 0
                    ? "font-bold text-[#10243D]"
                    : "font-medium text-[#64748B]"
                }`}
              >
                {bucket.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export interface StatusSegment {
  label: string;
  count: number;
  color: string;
}

export function SubscriptionBreakdown({
  title,
  subtitle,
  segments,
}: {
  title: string;
  subtitle: string;
  segments: StatusSegment[];
}) {
  const total = segments.reduce((acc, s) => acc + s.count, 0);
  const [hoveredSeg, setHoveredSeg] = React.useState<StatusSegment | null>(null);
  const size = 152;
  const stroke = 20;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(11,31,58,0.04)] flex flex-col card-elevate">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-[#172B45]">{title}</h3>
        <p className="text-[11px] text-[#64748B] mt-0.5">{subtitle}</p>
      </div>

      {total === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F5F7FB]/50 text-xs text-[#64748B]">
          No subscription records found yet.
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 my-auto">
          {/* Crisp SVG Donut Ring */}
          <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img" aria-label={title}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth={stroke}
              />
              {segments.map((seg) => {
                if (seg.count <= 0) return null;
                const arcLen = (seg.count / total) * circumference;
                const dashOffset = -cumulativeOffset;
                cumulativeOffset += arcLen;
                const isHovered = hoveredSeg?.label === seg.label;
                return (
                  <circle
                    key={seg.label}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isHovered ? stroke + 3 : stroke}
                    strokeDasharray={`${Math.max(arcLen - 2, 1)} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="butt"
                    className="cursor-pointer transition-all duration-150"
                    aria-label={`${seg.label}: ${seg.count} (${Math.round((seg.count / total) * 100)}%)`}
                    onMouseEnter={() => setHoveredSeg(seg)}
                    onMouseLeave={() => setHoveredSeg(null)}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
              <span className="text-[10px] font-medium uppercase tracking-wide text-[#64748B] truncate max-w-[90px]">
                {hoveredSeg ? hoveredSeg.label : "Total"}
              </span>
              <span className="text-2xl font-extrabold text-[#172B45] tabular-nums leading-tight">
                {hoveredSeg ? hoveredSeg.count : total}
              </span>
              {hoveredSeg && (
                <span className="text-[10px] font-semibold text-[#087CC1] tabular-nums">
                  {Math.round((hoveredSeg.count / total) * 100)}%
                </span>
              )}
            </div>
          </div>

          {/* 2-Column Clean Legend */}
          <div className="w-full grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
            {segments.map((seg) => {
              const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
              return (
                <div key={seg.label} className="flex items-center justify-between gap-1.5 min-w-0">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="font-medium text-[#475569] truncate">{seg.label}</span>
                  </span>
                  <span className="font-semibold text-[#172B45] tabular-nums shrink-0">
                    {seg.count} <span className="font-normal text-[#64748B]">{pct}%</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
