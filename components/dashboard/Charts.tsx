"use client";

import { useState } from "react";
import type { TrafficChartPoint } from "@/components/dashboard/types";

interface TrafficComparisonChartProps {
  data: TrafficChartPoint[];
  rangeLabel: string;
}

export function TrafficComparisonChart({
  data,
  rangeLabel,
}: TrafficComparisonChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const hasAnyTraffic = data.some((d) => d.human > 0 || d.bot > 0);
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.human, d.bot])
  );

  const chartWidth = 680;
  const chartHeight = 200;
  const padLeft = 36;
  const padRight = 12;
  const padTop = 16;
  const padBottom = 34;
  const innerW = chartWidth - padLeft - padRight;
  const innerH = chartHeight - padTop - padBottom;

  const groupWidth = data.length > 0 ? innerW / data.length : innerW;
  const barWidth = Math.max(4, Math.min(20, groupWidth * 0.34));
  const barGap = Math.max(2, Math.min(6, groupWidth * 0.08));

  const yTicks = [0, 0.5, 1].map((ratio) => ({
    value: Math.round(maxVal * ratio),
    y: padTop + innerH - ratio * innerH,
  }));

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Human vs Bot &amp; AI Crawler Traffic
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Verified human events compared against silently filtered bots ({rangeLabel}).
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-teal-600 dark:bg-teal-400" />
            Human
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/85 dark:bg-amber-400/85" />
            Bots &amp; AI Crawlers
          </span>
        </div>
      </div>

      {!hasAnyTraffic ? (
        <div className="mt-4 flex h-[180px] items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          No traffic recorded in this time window yet.
        </div>
      ) : (
        <div className="relative mt-4">
          {activePoint && hoveredIdx !== null && (
            <div
              role="status"
              className="pointer-events-none absolute right-2 top-0 z-10 rounded-lg border border-slate-900/10 bg-slate-900/95 px-2.5 py-1.5 text-[11px] text-white shadow-md dark:border-slate-700 dark:bg-slate-950/95"
            >
              <p className="font-semibold text-slate-100">{activePoint.label}</p>
              <p className="mt-0.5 font-mono text-teal-300">
                Human: {activePoint.human}
              </p>
              <p className="font-mono text-amber-300">
                Bots/AI: {activePoint.bot}
              </p>
            </div>
          )}

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              role="img"
              aria-label={`Bar chart comparing human traffic and bot or AI crawler traffic over ${rangeLabel}`}
              className="h-[200px] w-full min-w-[360px]"
            >
              <title>Human vs Bot &amp; AI Crawler Traffic ({rangeLabel})</title>
              {/* Grid lines */}
              {yTicks.map((tick) => (
                <g key={tick.y}>
                  <line
                    x1={padLeft}
                    y1={tick.y}
                    x2={chartWidth - padRight}
                    y2={tick.y}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth="1"
                    strokeDasharray={tick.value === 0 ? undefined : "3 3"}
                  />
                  <text
                    x={padLeft - 8}
                    y={tick.y + 4}
                    textAnchor="end"
                    className="fill-slate-400 font-mono text-[10px] dark:fill-slate-500"
                  >
                    {tick.value}
                  </text>
                </g>
              ))}

              {/* Bar groups */}
              {data.map((point, idx) => {
                const groupX = padLeft + idx * groupWidth;
                const centerX = groupX + groupWidth / 2;
                const humanH = Math.max(
                  point.human > 0 ? 3 : 0,
                  (point.human / maxVal) * innerH
                );
                const botH = Math.max(
                  point.bot > 0 ? 3 : 0,
                  (point.bot / maxVal) * innerH
                );
                const humanX = centerX - barWidth - barGap / 2;
                const botX = centerX + barGap / 2;
                const isHovered = hoveredIdx === idx;

                return (
                  <g
                    key={point.label}
                    tabIndex={0}
                    role="graphics-symbol"
                    aria-label={`${point.label}: ${point.human} human events, ${point.bot} bot or AI crawler hits`}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(idx)}
                    onBlur={() => setHoveredIdx(null)}
                    className="cursor-pointer outline-none"
                  >
                    <rect
                      x={groupX}
                      y={padTop}
                      width={groupWidth}
                      height={innerH}
                      className={
                        isHovered
                          ? "fill-slate-900/5 dark:fill-slate-100/5"
                          : "fill-transparent"
                      }
                      rx="4"
                    />
                    <rect
                      x={humanX}
                      y={padTop + innerH - humanH}
                      width={barWidth}
                      height={humanH}
                      rx="2"
                      className="fill-teal-600 transition-opacity dark:fill-teal-400"
                      opacity={hoveredIdx === null || isHovered ? 1 : 0.45}
                    />
                    <rect
                      x={botX}
                      y={padTop + innerH - botH}
                      width={barWidth}
                      height={botH}
                      rx="2"
                      className="fill-amber-500/85 transition-opacity dark:fill-amber-400/85"
                      opacity={hoveredIdx === null || isHovered ? 1 : 0.45}
                    />
                    {(data.length <= 10 ||
                      idx % Math.ceil(data.length / 8) === 0 ||
                      idx === data.length - 1) && (
                      <text
                        x={centerX}
                        y={chartHeight - 10}
                        textAnchor="middle"
                        className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
                      >
                        {point.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
