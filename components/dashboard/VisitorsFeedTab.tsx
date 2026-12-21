"use client";

import { useState } from "react";
import type { RangeKey } from "@/components/dashboard/types";
import type { SessionNarrative } from "@/lib/timeline";

interface VisitorsFeedTabProps {
  sessions: SessionNarrative[];
  range: RangeKey;
}

type FeedFilter = "all" | "clicks" | "conversions" | "ai" | "high_intent";

function getScoreBadge(score: number | null | undefined) {
  if (typeof score !== "number" || !Number.isFinite(score)) return null;
  if (score >= 70) {
    return {
      label: `${score} · High`,
      className:
        "border-emerald-600/25 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300",
    };
  }
  if (score >= 40) {
    return {
      label: `${score} · Medium`,
      className:
        "border-amber-600/25 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/60 dark:text-amber-300",
    };
  }
  return {
    label: `${score} · Low`,
    className:
      "border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };
}

export function VisitorsFeedTab({ sessions, range }: VisitorsFeedTabProps) {
  const [timelineQuery, setTimelineQuery] = useState("");
  const [timelineFilter, setTimelineFilter] = useState<FeedFilter>("all");
  const [timelinePage, setTimelinePage] = useState(1);
  const [expandedSessions, setExpandedSessions] = useState<
    Record<string, boolean>
  >({});

  const SESSIONS_PER_PAGE = 8;

  const filteredSessions = sessions.filter((session) => {
    if (timelineFilter === "conversions" && !session.hasConversion) return false;
    if (timelineFilter === "clicks" && !session.hasLinkClick) return false;
    if (timelineFilter === "ai" && !session.aiReferralEngine) return false;
    if (
      timelineFilter === "high_intent" &&
      !((session.humanScore ?? 0) >= 70 || session.hasConversion)
    ) {
      return false;
    }

    const q = timelineQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      session.location.toLowerCase().includes(q) ||
      session.source.toLowerCase().includes(q) ||
      session.device.toLowerCase().includes(q) ||
      (session.referrerHost ?? "").toLowerCase().includes(q) ||
      (session.utmSource ?? "").toLowerCase().includes(q) ||
      (session.utmCampaign ?? "").toLowerCase().includes(q) ||
      (session.aiReferralEngine ?? "").toLowerCase().includes(q) ||
      session.items.some((item) => item.sentence.toLowerCase().includes(q))
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSessions.length / SESSIONS_PER_PAGE)
  );
  const safePage = Math.min(timelinePage, totalPages);
  const paginatedSessions = filteredSessions.slice(
    (safePage - 1) * SESSIONS_PER_PAGE,
    safePage * SESSIONS_PER_PAGE
  );

  const toggleSessionExpand = (id: string) => {
    setExpandedSessions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const csvUrl = `/api/events/export?range=${encodeURIComponent(range)}&format=csv`;
  const jsonUrl = `/api/events/export?range=${encodeURIComponent(range)}&format=json`;

  return (
    <section
      data-tour="tour-timelines"
      className="rounded-xl border border-slate-900/10 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900/80"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Live Signal Feed: Verified Humans
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Plain-English sessions with Human Score, referrer/UTM attribution, scroll depth, and dwell time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-slate-400">
            {filteredSessions.length} session
            {filteredSessions.length === 1 ? "" : "s"}
          </span>
          <a
            href={csvUrl}
            download
            className="inline-flex h-8 items-center rounded-lg border border-slate-900/12 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Export CSV
          </a>
          <a
            href={jsonUrl}
            download
            className="inline-flex h-8 items-center rounded-lg border border-slate-900/12 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Export JSON
          </a>
        </div>
      </div>

      {sessions.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-900/8 pb-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "clicks", label: "Smart Links" },
                { id: "conversions", label: "Actions" },
                { id: "ai", label: "AI Referrals" },
                { id: "high_intent", label: "High Intent" },
              ] as const
            ).map((chip) => {
              const active = timelineFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => {
                    setTimelineFilter(chip.id);
                    setTimelinePage(1);
                  }}
                  aria-pressed={active}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950"
                      : "border border-slate-900/10 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-slate-100"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <input
            type="search"
            value={timelineQuery}
            onChange={(e) => {
              setTimelineQuery(e.target.value);
              setTimelinePage(1);
            }}
            placeholder="Search city, source, UTM, or page..."
            aria-label="Search visitor sessions"
            className="h-8 w-full rounded-lg border border-slate-900/12 bg-[#FAFAF9] px-3 text-xs text-slate-900 outline-none focus:border-teal-600 sm:w-64 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      )}

      {sessions.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          No human visitor sessions recorded yet. Share a Smart Link or embed{" "}
          <code className="font-mono">/s.js</code> to see live timelines here.
        </p>
      ) : paginatedSessions.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          No sessions match your current filter.
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {paginatedSessions.map((session) => {
              const isExpanded = Boolean(expandedSessions[session.sessionId]);
              const PREVIEW_COUNT = 3;
              const visibleItems = isExpanded
                ? session.items
                : session.items.slice(0, PREVIEW_COUNT);
              const hiddenCount = Math.max(
                0,
                session.items.length - PREVIEW_COUNT
              );
              const scoreBadge = getScoreBadge(session.humanScore);

              return (
                <article
                  key={session.sessionId}
                  className="flex flex-col rounded-xl border border-slate-900/8 bg-[#FAFAF9] p-4 dark:border-slate-800 dark:bg-slate-950/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 pb-2.5 text-xs dark:border-slate-800">
                    <div className="min-w-0">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {session.location}
                      </span>
                      <span className="ml-1.5 text-slate-400">
                        · {session.device} · {session.lastTime}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {scoreBadge && (
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${scoreBadge.className}`}
                        >
                          {scoreBadge.label}
                        </span>
                      )}
                      <span className="rounded bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-medium text-teal-700 dark:bg-teal-950/80 dark:text-teal-300">
                        {session.source}
                      </span>
                    </div>
                  </div>

                  {/* Attribution & Engagement Pills */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                    {session.aiReferralEngine && (
                      <span className="rounded bg-teal-600 px-1.5 py-0.5 font-medium text-white dark:bg-teal-500 dark:text-slate-950">
                        AI Referral · {session.aiReferralEngine}
                      </span>
                    )}
                    {session.isHumanVerified && (session.humanScore ?? 0) >= 40 && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                        Human Verified
                      </span>
                    )}
                    {session.referrerHost && (
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        ref: {session.referrerHost}
                      </span>
                    )}
                    {session.utmSource && (
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        utm: {session.utmSource}
                        {session.utmCampaign ? `/${session.utmCampaign}` : ""}
                      </span>
                    )}
                    {session.utmMedium && (
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {session.utmMedium}
                      </span>
                    )}
                    <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {session.rawEventCount} events
                    </span>
                    {session.maxScroll > 0 && (
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {session.maxScroll}% scroll
                      </span>
                    )}
                    {session.totalDwellLabel && (
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {session.totalDwellLabel} read
                      </span>
                    )}
                    {session.hasConversion && (
                      <span className="rounded bg-teal-500/15 px-1.5 py-0.5 font-medium text-teal-700 dark:text-teal-300">
                        Action taken
                      </span>
                    )}
                  </div>

                  <ol className="mt-3 space-y-2">
                    {visibleItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start gap-2.5 text-xs"
                      >
                        <span className="mt-0.5 shrink-0 font-mono text-slate-400 dark:text-slate-500">
                          {item.time}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={
                              item.isConversion
                                ? "font-semibold text-teal-700 dark:text-teal-300"
                                : "text-slate-700 dark:text-slate-200"
                            }
                          >
                            {item.sentence}
                          </p>
                          {item.detail && (
                            <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                              {item.detail}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>

                  {hiddenCount > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleSessionExpand(session.sessionId)}
                      className="mt-3 self-start text-xs font-medium text-teal-700 transition-colors hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                    >
                      {isExpanded
                        ? "Show less"
                        : `Show ${hiddenCount} more step${hiddenCount === 1 ? "" : "s"}`}
                    </button>
                  )}
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-between border-t border-slate-900/8 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span>
                Showing {(safePage - 1) * SESSIONS_PER_PAGE + 1}–
                {Math.min(
                  safePage * SESSIONS_PER_PAGE,
                  filteredSessions.length
                )}{" "}
                of {filteredSessions.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setTimelinePage((p) => Math.max(1, p - 1))}
                  className="rounded-md border border-slate-900/12 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Prev
                </button>
                <span className="font-mono">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setTimelinePage((p) => Math.min(totalPages, p + 1))
                  }
                  className="rounded-md border border-slate-900/12 px-2.5 py-1 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
