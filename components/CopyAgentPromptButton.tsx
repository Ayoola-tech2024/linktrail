"use client";

import { useState } from "react";

interface CopyAgentPromptButtonProps {
  scriptUrl: string;
  label?: string;
  className?: string;
}

export function buildAgentSetupPrompt(scriptUrl: string): string {
  return [
    "Add TrueTraffic analytics to this project:",
    "",
    `1. Load this script once in the global <head> (or root layout):`,
    `   <script src="${scriptUrl}" defer></script>`,
    "",
    "2. Tag key buttons and links with `data-pl-event` so clicks show up in plain-English visitor timelines:",
    '   - Primary CTA: data-pl-event="cta_click"',
    '   - Checkout / Buy button: data-pl-event="checkout_start"',
    '   - Contact / Download / Signup button: data-pl-event="signup_click" (or a clear name)',
    "",
    "3. Keep it privacy-safe and ad-blocker resilient (optional for Next.js):",
    "   Proxy `/s.js` and `/ingest` to `https://truetraffic.damisile.name.ng` using `rewrites()` in `next.config.ts`, then load `<script src=\"/s.js\" defer />`.",
    "",
    "4. Do not add third-party cookies or record form inputs/keystrokes.",
    "",
    "Reference: https://truetraffic.damisile.name.ng/llms.txt",
  ].join("\n");
}

export function CopyAgentPromptButton({
  scriptUrl,
  label = "Copy AI Prompt",
  className = "",
}: CopyAgentPromptButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildAgentSetupPrompt(scriptUrl));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={
        className ||
        "inline-flex h-10 items-center justify-center rounded-lg border border-slate-900/12 bg-white px-4 text-sm font-medium text-slate-800 transition-all hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      }
    >
      {copied ? "Prompt Copied!" : label}
    </button>
  );
}
