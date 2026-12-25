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
  tab: string;
  title: string;
  subtitle: string;
  badge: string;
  tone: "human" | "muted";
  footerNote: string;
  steps: TimelineStep[];
}

const SCENARIOS: ChannelScenario[] = [
  {
    id: "store",
    tab: "Store",
    title: "Lagos, Nigeria · iPhone",
    subtitle: "Came from Instagram bio (/r/ig-drop)",
    badge: "Real person",
    tone: "human",
    footerNote: "Telegram alert sent when they started checkout",
    steps: [
      {
        time: "7:12 pm",
        label: "Tapped your Instagram link",
        detail: "Opened the linen overshirt product page.",
      },
      {
        time: "7:13 pm",
        label: "Scrolled through most of the page",
        detail: "Real phone touch and 1 minute 46 seconds reading.",
      },
      {
        time: "7:14 pm",
        label: "Clicked Checkout",
        detail: "Alert sent to your phone right away.",
        highlight: true,
      },
    ],
  },
  {
    id: "portfolio",
    tab: "Portfolio",
    title: "London, UK · Desktop",
    subtitle: "Came from LinkedIn (/r/li)",
    badge: "Real person",
    tone: "human",
    footerNote: "Telegram alert sent when they downloaded your CV",
    steps: [
      {
        time: "2:02 pm",
        label: "Clicked your LinkedIn bio link",
        detail: "Landed directly on your portfolio.",
      },
      {
        time: "2:03 pm",
        label: "Read for 2 minutes 14 seconds",
        detail: "Scrolled down to your case studies.",
      },
      {
        time: "2:04 pm",
        label: "Downloaded your CV",
        detail: "You know a real person checked your work.",
        highlight: true,
      },
    ],
  },
  {
    id: "email",
    tab: "Email",
    title: "Bengaluru, India · Desktop",
    subtitle: "Came from Google search",
    badge: "Real person",
    tone: "human",
    footerNote: "Verified by real scroll and reading time",
    steps: [
      {
        time: "9:25 am",
        label: "Found your article on Google",
        detail: "No short link needed for direct site visits.",
      },
      {
        time: "9:26 am",
        label: "Read all the way to the bottom",
        detail: "100% scroll depth in 1 minute 22 seconds.",
      },
      {
        time: "9:27 am",
        label: "Opened your contact page",
        detail: "Logged cleanly in one single story.",
        highlight: true,
      },
    ],
  },
  {
    id: "crawler",
    tab: "Bots",
    title: "DeKalb, US · Datacenter",
    subtitle: "Meta AI crawler sweeping your blog",
    badge: "Silenced",
    tone: "muted",
    footerNote: "Zero phone alerts sent",
    steps: [
      {
        time: "6:41 am",
        label: "Meta-ExternalAgent opened your blog",
        detail: "Recognized as an automated AI crawler.",
      },
      {
        time: "6:43 am",
        label: "Checked 9 posts in a few minutes",
        detail: "Zero scrolling, zero mouse movement.",
      },
      {
        time: "6:44 am",
        label: "Saved quietly to your AI log",
        detail: "Good for search indexing. Kept out of your real feed.",
        highlight: true,
      },
    ],
  },
];

export function SessionPreview() {
  const [activeId, setActiveId] = useState<string>("store");
  const active = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];
  const isMuted = active.tone === "muted";

  return (
    <div id="timeline" className="mx-auto max-w-3xl">
      <div className="mb-5 flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
        {SCENARIOS.map((scenario) => {
          const isSelected = scenario.id === active.id;
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => setActiveId(scenario.id)}
              className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition-all sm:px-4 sm:text-sm ${
                isSelected
                  ? "bg-[#111827] text-white dark:bg-white dark:text-[#0B0D10]"
                  : "text-[#4B5563] hover:bg-black/[0.04] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:bg-white/[0.06] dark:hover:text-white"
              }`}
            >
              {scenario.tab}
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-3xl border border-black/8 bg-white p-6 shadow-[0_30px_80px_-36px_rgba(17,24,39,0.18)] sm:p-9 dark:border-white/10 dark:bg-[#13161B] dark:shadow-[0_32px_80px_-30px_rgba(0,0,0,0.65)]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/6 pb-6 dark:border-white/8">
          <div>
            <p className="font-display text-xl font-semibold tracking-tight text-[#111827] dark:text-white">
              {active.title}
            </p>
            <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              {active.subtitle}
            </p>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
              isMuted
                ? "bg-amber-50 text-amber-800 dark:bg-amber-500/12 dark:text-amber-300"
                : "bg-teal-50 text-[#0F766E] dark:bg-teal-500/12 dark:text-teal-300"
            }`}
          >
            {active.badge}
          </span>
        </div>

        <ol className="mt-7 space-y-6">
          {active.steps.map((step, idx) => (
            <li
              key={`${active.id}-${step.time}`}
              style={{ animationDelay: `${idx * 65}ms` }}
              className="animate-step-in relative flex gap-4"
            >
              {idx < active.steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[5px] top-5 h-[calc(100%+12px)] w-px bg-black/8 dark:bg-white/10"
                />
              )}
              <span
                aria-hidden="true"
                className={`mt-2 h-[11px] w-[11px] shrink-0 rounded-full ${
                  step.highlight
                    ? isMuted
                      ? "bg-amber-500"
                      : "bg-[#0F766E] dark:bg-teal-400"
                    : "bg-[#D1D5DB] dark:bg-white/25"
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p
                    className={`text-[15px] font-semibold ${
                      step.highlight
                        ? isMuted
                          ? "text-amber-800 dark:text-amber-300"
                          : "text-[#0F766E] dark:text-teal-300"
                        : "text-[#111827] dark:text-white"
                    }`}
                  >
                    {step.label}
                  </p>
                  <span className="text-xs text-[#9CA3AF] dark:text-[#6B7280]">
                    {step.time}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#6B7280] dark:text-[#9CA3AF]">
                  {step.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p
          className={`mt-7 border-t border-black/6 pt-5 text-sm font-medium dark:border-white/8 ${
            isMuted
              ? "text-amber-700 dark:text-amber-300"
              : "text-[#0F766E] dark:text-teal-300"
          }`}
        >
          {active.footerNote}
        </p>
      </div>
    </div>
  );
}
