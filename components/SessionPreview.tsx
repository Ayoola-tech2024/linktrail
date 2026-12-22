"use client";

import { useState } from "react";

interface TimelineStep {
  time: string;
  label: string;
  detail: string;
  highlight?: boolean;
}

interface ChannelScenario {
  id: string;
  channel: string;
  shortLink: string;
  location: string;
  device: string;
  referrer: string;
  utm?: string;
  scoreLabel: string;
  scoreTone: "human" | "muted";
  alertNote: string;
  steps: TimelineStep[];
}

const SCENARIOS: ChannelScenario[] = [
  {
    id: "linkedin",
    channel: "LinkedIn Bio",
    shortLink: "truetraffic.damisile.name.ng/r/li",
    location: "London, UK",
    device: "Desktop · Chrome",
    referrer: "linkedin.com",
    utm: "utm_source=linkedin",
    scoreLabel: "Human Score 91/100",
    scoreTone: "human",
    alertNote: "Telegram alert sent on download_cv",
    steps: [
      {
        time: "14:02:11",
        label: "Clicked LinkedIn Smart Link (/r/li)",
        detail: "307 redirect → ?__pl=9f4a...8c21 · referrer: linkedin.com",
      },
      {
        time: "14:02:12",
        label: "Landed on /portfolio",
        detail: "Session stitched · URL cleaned via replaceState",
      },
      {
        time: "14:03:04",
        label: "Scrolled 75% down page",
        detail: "human_verified · Active dwell time: 2m 14s",
      },
      {
        time: "14:04:19",
        label: "Triggered download_cv",
        detail: "High-intent interaction · Notification dispatched",
        highlight: true,
      },
    ],
  },
  {
    id: "github",
    channel: "GitHub README",
    shortLink: "truetraffic.damisile.name.ng/r/gh",
    location: "San Francisco, US",
    device: "Desktop · Firefox",
    referrer: "github.com",
    utm: "utm_medium=readme",
    scoreLabel: "Human Score 94/100",
    scoreTone: "human",
    alertNote: "Telegram alert sent on contact_click",
    steps: [
      {
        time: "09:18:03",
        label: "Clicked GitHub Profile Link (/r/gh)",
        detail: "307 redirect → ?__pl=3d19...a04e · utm_medium=readme",
      },
      {
        time: "09:18:04",
        label: "Landed on /projects/linktrail",
        detail: "Preview bots filtered · Human session verified",
      },
      {
        time: "09:19:22",
        label: "Navigated to /architecture",
        detail: "SPA route change captured · Scrolled 100%",
      },
      {
        time: "09:20:05",
        label: "Triggered contact_click",
        detail: "Active dwell 3m 02s · Notification dispatched",
        highlight: true,
      },
    ],
  },
  {
    id: "email",
    channel: "Email Signature",
    shortLink: "truetraffic.damisile.name.ng/r/cv",
    location: "Lagos, NG",
    device: "Mobile · Safari",
    referrer: "Direct / Email",
    utm: "ref=signature",
    scoreLabel: "Human Score 86/100",
    scoreTone: "human",
    alertNote: "Alert sent on verified human signal",
    steps: [
      {
        time: "16:41:09",
        label: "Clicked Email Signature Link (/r/cv)",
        detail: "No fragile 1x1 pixel · Deterministic click signal",
      },
      {
        time: "16:41:10",
        label: "Landed on /resume",
        detail: "Session stitched · Edge geo resolved",
      },
      {
        time: "16:41:58",
        label: "Scrolled 50% down page",
        detail: "human_verified · Active dwell time: 1m 08s",
      },
      {
        time: "16:42:31",
        label: "Triggered book_intro_call",
        detail: "High-intent interaction · Notification dispatched",
        highlight: true,
      },
    ],
  },
  {
    id: "store",
    channel: "Store / Affiliate",
    shortLink: "truetraffic.damisile.name.ng/r/ig-drop",
    location: "Lagos, NG",
    device: "Mobile · Safari",
    referrer: "instagram.com",
    utm: "utm_source=ig_bio",
    scoreLabel: "Human Score 89/100",
    scoreTone: "human",
    alertNote: "Telegram alert sent on checkout_start",
    steps: [
      {
        time: "19:12:04",
        label: "Clicked Instagram Bio / Affiliate Link (/r/ig-drop)",
        detail: "307 redirect → ?__pl=7b2e...4f10 · utm_source=ig_bio",
      },
      {
        time: "19:12:05",
        label: "Landed on /products/linen-overshirt",
        detail: "First-party /s.js · Zero input scraping",
      },
      {
        time: "19:13:18",
        label: "Scrolled 75% down product page",
        detail: "human_verified · Active dwell time: 1m 46s",
      },
      {
        time: "19:13:52",
        label: "Triggered checkout_start",
        detail: "High-intent buyer · Notification dispatched",
        highlight: true,
      },
    ],
  },
  {
    id: "crawler",
    channel: "AI Crawler (Muted)",
    shortLink: "damisile.name.ng/blog/*",
    location: "DeKalb, US (Datacenter)",
    device: "Bot · AI Indexer",
    referrer: "No referrer",
    scoreLabel: "Muted · AEO Logged",
    scoreTone: "muted",
    alertNote: "0 Telegram buzzes sent",
    steps: [
      {
        time: "06:41:02",
        label: "Meta-ExternalAgent swept /blog",
        detail: "Matched AI crawler UA + datacenter ASN · Logged to crawler_events",
      },
      {
        time: "06:42:18",
        label: "Meta-ExternalAgent hit 9 blog posts",
        detail: "No scroll, no pointermove, stateless session UUIDs",
      },
      {
        time: "06:44:09",
        label: "GPTBot crawled /case-studies",
        detail: "Classified as ai_crawler · Silently tracked for AEO visibility",
      },
      {
        time: "06:44:10",
        label: "Phone stayed completely silent",
        detail: "Stored in AI Crawlers / AEO tab with zero alert noise",
        highlight: true,
      },
    ],
  },
];

export function SessionPreview() {
  const [activeId, setActiveId] = useState<string>("linkedin");
  const active = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];
  const isMuted = active.scoreTone === "muted";

  return (
    <div
      id="timeline"
      className="rounded-2xl border border-slate-900/10 bg-white p-5 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.12)] transition-colors sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-[0_16px_44px_-16px_rgba(0,0,0,0.6)]"
    >
      <div className="flex flex-col gap-3 border-b border-slate-900/8 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isMuted ? "Silent AI Crawler Log" : "Stitched Session Timeline"}
            </p>
            <p className="mt-0.5 font-mono text-xs text-teal-700 dark:text-teal-400">
              {active.shortLink}
            </p>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
              isMuted
                ? "bg-amber-50 text-amber-800 ring-1 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30"
                : "bg-teal-50 text-teal-800 ring-1 ring-teal-600/20 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-500/30"
            }`}
          >
            {active.scoreLabel}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Channel examples"
          className="flex flex-wrap gap-1 rounded-lg border border-slate-900/10 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950"
        >
          {SCENARIOS.map((scenario) => {
            const isSelected = scenario.id === active.id;
            return (
              <button
                key={scenario.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveId(scenario.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                  isSelected
                    ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {scenario.channel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          ref: {active.referrer}
        </span>
        {active.utm && (
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {active.utm}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          {active.location} · {active.device}
        </span>
        <span
          className={`font-mono ${
            isMuted
              ? "text-amber-700 dark:text-amber-400"
              : "text-teal-700 dark:text-teal-400"
          }`}
        >
          {active.alertNote}
        </span>
      </div>

      <ol className="mt-5 space-y-4">
        {active.steps.map((step, idx) => (
          <li
            key={`${active.id}-${step.time}`}
            style={{ animationDelay: `${idx * 70}ms` }}
            className="animate-step-in relative flex gap-3.5"
          >
            {idx < active.steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute left-[7px] top-5 h-[calc(100%+4px)] w-px bg-slate-200 dark:bg-slate-700/80"
              />
            )}
            <span
              aria-hidden="true"
              className={`mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 transition-colors ${
                step.highlight
                  ? isMuted
                    ? "border-amber-600 bg-amber-500 dark:border-amber-400 dark:bg-amber-400"
                    : "border-teal-600 bg-teal-500 dark:border-teal-400 dark:bg-teal-400"
                  : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p
                  className={`text-sm font-medium ${
                    step.highlight
                      ? isMuted
                        ? "text-amber-800 dark:text-amber-300"
                        : "text-teal-800 dark:text-teal-300"
                      : "text-slate-900 dark:text-slate-100"
                  }`}
                >
                  {step.label}
                </p>
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                  {step.time}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
