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
  alertNote: string;
  steps: TimelineStep[];
}

const SCENARIOS: ChannelScenario[] = [
  {
    id: "linkedin",
    channel: "LinkedIn Bio",
    shortLink: "linktrail.damisile.name.ng/r/li",
    location: "London, UK",
    device: "Desktop · Chrome",
    alertNote: "Telegram alert sent on download_cv",
    steps: [
      {
        time: "14:02:11",
        label: "Clicked LinkedIn Smart Link (/r/li)",
        detail: "307 redirect → ?__pl=9f4a...8c21",
      },
      {
        time: "14:02:12",
        label: "Landed on /portfolio",
        detail: "Session stitched · URL cleaned via replaceState",
      },
      {
        time: "14:03:04",
        label: "Scrolled 75% down page",
        detail: "Active dwell time: 2m 14s",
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
    shortLink: "linktrail.damisile.name.ng/r/gh",
    location: "San Francisco, US",
    device: "Desktop · Firefox",
    alertNote: "Telegram alert sent on contact_click",
    steps: [
      {
        time: "09:18:03",
        label: "Clicked GitHub Profile Link (/r/gh)",
        detail: "307 redirect → ?__pl=3d19...a04e",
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
    shortLink: "linktrail.damisile.name.ng/r/cv",
    location: "Lagos, NG",
    device: "Mobile · Safari",
    alertNote: "Alert sent immediately on click",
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
        detail: "Active dwell time: 1m 08s",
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
    shortLink: "linktrail.damisile.name.ng/r/ig-drop",
    location: "Lagos, NG",
    device: "Mobile · Safari",
    alertNote: "Telegram alert sent on checkout_start",
    steps: [
      {
        time: "19:12:04",
        label: "Clicked Instagram Bio / Affiliate Link (/r/ig-drop)",
        detail: "307 redirect → ?__pl=7b2e...4f10",
      },
      {
        time: "19:12:05",
        label: "Landed on /products/linen-overshirt",
        detail: "First-party /s.js · Zero input scraping",
      },
      {
        time: "19:13:18",
        label: "Scrolled 75% down product page",
        detail: "Active dwell time: 1m 46s",
      },
      {
        time: "19:13:52",
        label: "Triggered checkout_start",
        detail: "High-intent buyer · Notification dispatched",
        highlight: true,
      },
    ],
  },
];

export function SessionPreview() {
  const [activeId, setActiveId] = useState<string>("linkedin");
  const active = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];

  return (
    <div
      id="timeline"
      className="rounded-2xl border border-slate-900/10 bg-white p-5 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.12)] transition-colors sm:p-6 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-[0_16px_44px_-16px_rgba(0,0,0,0.6)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/8 pb-4 dark:border-slate-800">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Stitched Session Timeline
          </p>
          <p className="mt-0.5 font-mono text-xs text-teal-700 dark:text-teal-400">
            {active.shortLink}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Channel examples"
          className="inline-flex rounded-lg border border-slate-900/10 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950"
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>
          {active.location} · {active.device}
        </span>
        <span className="font-mono text-teal-700 dark:text-teal-400">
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
                  ? "border-teal-600 bg-teal-500 dark:border-teal-400 dark:bg-teal-400"
                  : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p
                  className={`text-sm font-medium ${
                    step.highlight
                      ? "text-teal-800 dark:text-teal-300"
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
