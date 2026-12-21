"use client";

import { useEffect, useState } from "react";
import {
  formatDateTimeShort,
  formatRelativeTime,
  RANGE_OPTIONS,
  type CrawlersApiResponse,
  type RangeKey,
} from "@/components/dashboard/types";

interface AiCrawlersTabProps {
  range: RangeKey;
  onRangeChange: (range: RangeKey) => void;
}

const CATEGORY_BADGES: Record<string, { label: string; className: string }> = {
  ai_crawler: {
    label: "AI Crawler",
    className:
      "border-amber-600/30 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/60 dark:text-amber-300",
  },
  search_engine: {
    label: "Search Engine",
    className:
      "border-sky-600/25 bg-sky-50 text-sky-800 dark:border-sky-500/35 dark:bg-sky-950/60 dark:text-sky-300",
  },
  social_preview: {
    label: "Social Preview",
    className:
      "border-indigo-600/25 bg-indigo-50 text-indigo-800 dark:border-indigo-500/35 dark:bg-indigo-950/60 dark:text-indigo-300",
  },
  headless: {
    label: "Headless",
    className:
      "border-rose-600/25 bg-rose-50 text-rose-800 dark:border-rose-500/35 dark:bg-rose-950/60 dark:text-rose-300",
  },
  monitoring: {
    label: "Monitoring",
    className:
      "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  http_client: {
    label: "HTTP Client",
    className:
      "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  datacenter_suspicious: {
    label: "Datacenter",
    className:
      "border-orange-600/25 bg-orange-50 text-orange-800 dark:border-orange-500/35 dark:bg-orange-950/60 dark:text-orange-300",
  },
};

function getCategoryStyle(category: string) {
  return (
    CATEGORY_BADGES[category] ?? {
      label: category.replace(/_/g, " "),
      className:
        "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
    }
  );
}

export function AiCrawlersTab({ range, onRangeChange }: AiCrawlersTabProps) {
  const [data, setData] = useState<CrawlersApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/crawlers?range=${encodeURIComponent(range)}`);
        const json = (await res.json().catch(() => ({}))) as CrawlersApiResponse;
        if (!active) return;
        if (!res.ok) {
          setError(json.error || "Failed to load AI crawler analytics.");
          setData(null);
        } else {
          setData(json);
        }
      } catch {
        if (!active) return;
        setError("Network error while loading AI crawler analytics.");
        setData(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [range]);

  const maxBotHits = Math.max(
    1,
    ...(data?.byBot.map((b) => b.hits) ?? [1])
  );

  return (
    <div className="space-y-6">
      {/* Header & Range Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            AI Crawlers &amp; AEO Intelligence
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Track Meta, OpenAI, Anthropic, Perplexity, Bytespider, and search engines reading your content.
          </p>
        </div>

        <div
          role="group"
          aria-label="Crawler time range filter"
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

      {/* Plain-English Banner */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-50/70 px-4 py-3 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-100">
        <p className="font-medium">
          AI assistants &amp; crawlers are reading your site silently, with zero phone buzzes triggered.
        </p>
        <p className="mt-0.5 text-amber-900/80 dark:text-amber-200/80">
          Bot hits are stored separately so your human visitor feed and Telegram alerts stay 100% clean while you still measure Answer Engine Optimization (AEO / GEO) pickup.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {data?.migrationRequired && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200">
          <p className="font-semibold">Database migration required</p>
          <p className="mt-0.5">
            The <code className="font-mono">crawler_events</code> table has not been created yet. Run the schema migration to start logging AI crawler hits silently.
          </p>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-xl border border-slate-900/8 bg-white dark:border-slate-800 dark:bg-slate-900/60"
            />
          ))}
        </div>
      ) : data ? (
        <>
          {/* Breakdown KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-900/10 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Bot Hits
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50">
                {data.summary.totalHits.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-white p-4 dark:border-amber-500/30 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                AI Crawlers
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-amber-700 dark:text-amber-400">
                {data.summary.aiCrawlerHits.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Search Engines
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-sky-700 dark:text-sky-400">
                {data.summary.searchEngineHits.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Unique Bots
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50">
                {data.summary.uniqueBots.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/80">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Unique Pages Crawled
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-teal-700 dark:text-teal-400">
                {data.summary.uniquePaths.toLocaleString()}
              </p>
            </div>
          </div>

          {/* By Bot & Most Crawled Pages */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                By Bot / AI Platform
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Which crawlers are indexing your content and when they last visited.
              </p>

              {data.byBot.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  No bot or AI crawler hits recorded in this window yet.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {data.byBot.map((bot) => {
                    const style = getCategoryStyle(bot.bot_category);
                    const pct = Math.max(4, Math.round((bot.hits / maxBotHits) * 100));
                    return (
                      <li key={`${bot.bot_name}-${bot.bot_category}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                              {bot.bot_name}
                            </span>
                            <span
                              className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium ${style.className}`}
                            >
                              {style.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 font-mono text-[11px]">
                            <span className="text-slate-400">
                              {formatRelativeTime(bot.last_seen_at)}
                            </span>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {bot.hits}
                            </span>
                          </div>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full rounded-full bg-amber-500/85 dark:bg-amber-400/85"
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Most Crawled Pages
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Highlights which pages are getting indexed for AI search &amp; GEO.
              </p>

              {data.byPath.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  No crawled paths recorded in this window yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-900/8 dark:divide-slate-800">
                  {data.byPath.slice(0, 12).map((row) => (
                    <li
                      key={row.path}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs first:pt-0 last:pb-0"
                    >
                      <span className="truncate font-mono text-slate-700 dark:text-slate-200">
                        {row.path}
                      </span>
                      <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          {row.bot_count} bot{row.bot_count === 1 ? "" : "s"}
                        </span>
                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                          {row.hits}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Recent Crawler Hits Table */}
          <section className="rounded-xl border border-slate-900/10 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Recent Crawler Hits
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Latest 50 silently captured crawler requests.
            </p>

            {data.recent.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                No crawler hits yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-900/8 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2 pr-3">Bot Name</th>
                      <th className="py-2 pr-3">Category</th>
                      <th className="py-2 pr-3">Path</th>
                      <th className="py-2 pr-3">Location</th>
                      <th className="py-2 pr-3">ASN</th>
                      <th className="py-2 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/6 dark:divide-slate-800/80">
                    {data.recent.map((hit) => {
                      const style = getCategoryStyle(hit.bot_category);
                      const loc = [hit.city, hit.country]
                        .filter(Boolean)
                        .join(", ");
                      return (
                        <tr key={hit.id}>
                          <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                            {hit.bot_name}
                          </td>
                          <td className="py-2.5 pr-3">
                            <span
                              className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-medium ${style.className}`}
                            >
                              {style.label}
                            </span>
                          </td>
                          <td className="max-w-[220px] truncate py-2.5 pr-3 font-mono text-slate-600 dark:text-slate-300">
                            {hit.path || "/"}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-500 dark:text-slate-400">
                            {loc || "-"}
                          </td>
                          <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {hit.asn ? `AS${hit.asn}` : "-"}
                          </td>
                          <td className="whitespace-nowrap py-2.5 text-right font-mono text-[11px] text-slate-400">
                            {formatDateTimeShort(hit.created_at)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
