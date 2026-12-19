"use client";

import { TrafficComparisonChart } from "@/components/dashboard/Charts";
import {
  isAiSourceName,
  RANGE_OPTIONS,
  type AdminStats,
  type RangeKey,
  type TrafficChartPoint,
} from "@/components/dashboard/types";

interface OverviewTabProps {
  stats: AdminStats;
  activeLinksCount: number;
  range: RangeKey;
  onRangeChange: (range: RangeKey) => void;
  chartData: TrafficChartPoint[];
  onOpenCrawlers: () => void;
}

export function OverviewTab({
  stats,
  activeLinksCount,
  range,
  onRangeChange,
  chartData,
  onOpenCrawlers,
}: OverviewTabProps) {
  const aiCrawlers = stats.aiCrawlersDetected ?? 0;
  const rangeLabel =
    RANGE_OPTIONS.find((opt) => opt.id === range)?.label ?? "7d";

  return (
    <div className="space-y-6">
      {/* Section Header & Time Range Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Workspace Overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Real human attribution separated from bots and AI crawlers.
          </p>
        </div>

        <div
          role="group"
          aria-label="Time range filter"
          className="inline-flex rounded-lg border border-slate-900/10 bg-white p-0.5 dark:border-slate-800 dark:bg-slate-900"
        >
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onRangeChange(opt.id)}
                aria-pressed={active}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Strip */}
      <section aria-label="Overview metrics" data-tour="tour-kpi">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Human Visitors
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50">
              {stats.humanVisitors.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Human Events
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50">
              {stats.humanEvents.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Smart Links
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-teal-700 dark:text-teal-400">
              {activeLinksCount.toLocaleString()}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCrawlers}
            data-tour="tour-ai-kpi"
            className="group rounded-xl border border-amber-500/30 bg-amber-50/50 p-5 text-left transition-colors hover:border-amber-500/60 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-amber-500/30 dark:bg-amber-950/20 dark:hover:border-amber-400/60 dark:hover:bg-amber-950/35"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-amber-900 dark:text-amber-300">
                AI Crawlers Detected
              </p>
              <span
                aria-hidden="true"
                className="text-xs text-amber-700 transition-transform group-hover:translate-x-0.5 dark:text-amber-400"
              >
                →
              </span>
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-amber-700 dark:text-amber-400">
              {aiCrawlers.toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-amber-800/80 dark:text-amber-300/80">
              View AEO breakdown
            </p>
          </button>

          <div className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Bots Filtered
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-500 dark:text-slate-400">
              {stats.botsFiltered.toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      {/* Pure-SVG Human vs Bot/AI Crawler Bar Chart */}
      <TrafficComparisonChart data={chartData} rangeLabel={rangeLabel} />

      {/* Referrer & UTM Attribution Card */}
      <section
        aria-label="Referrer and UTM attribution"
        className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Referrer &amp; UTM Attribution
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Where real visitors came from, including AI referrals (ChatGPT, Perplexity, Claude, Gemini).
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-900/8 bg-[#FAFAF9] p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Top Sources &amp; Referrers
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {stats.topSources.length === 0 ? (
                <span className="text-xs text-slate-400">
                  No attributed visits in this window yet.
                </span>
              ) : (
                stats.topSources.map((s) => {
                  const aiRef = Boolean(s.isAiReferral || isAiSourceName(s.name));
                  return (
                    <span
                      key={s.name}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                        aiRef
                          ? "border-teal-600/30 bg-teal-50 text-teal-800 dark:border-teal-500/40 dark:bg-teal-950/60 dark:text-teal-200"
                          : "border-slate-900/10 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      {aiRef && (
                        <span className="rounded bg-teal-600 px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white dark:bg-teal-400 dark:text-slate-950">
                          AI
                        </span>
                      )}
                      <span>{s.name}</span>
                      <span className="font-mono text-teal-700 dark:text-teal-400">
                        {s.count}
                      </span>
                    </span>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-900/8 bg-[#FAFAF9] p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Top Landing Pages
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {stats.topPages.length === 0 ? (
                <span className="text-xs text-slate-400">
                  No pageviews in this window yet.
                </span>
              ) : (
                stats.topPages.map((p) => (
                  <span
                    key={p.path}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-900/10 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <span className="max-w-[200px] truncate">{p.path}</span>
                    <span className="text-teal-700 dark:text-teal-400">
                      {p.count}
                    </span>
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
