"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(id);
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      const id = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);

    // Safety fallback so content is never permanently stuck hidden
    const fallback = setTimeout(() => setVisible(true), 2200);

    return () => {
      observer.disconnect();
      clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal-base ${visible ? "reveal-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  duration?: number;
}

export function AnimatedCounter({
  target,
  suffix = "",
  duration = 1100,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState(target);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const startAnimation = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;
      const startTime = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(eased * target));
        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

export function LiveSignalBadge() {
  return (
    <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-teal-600/25 bg-teal-50/80 px-3 py-1 text-xs font-medium text-teal-800 shadow-xs backdrop-blur-sm dark:border-teal-500/30 dark:bg-teal-950/50 dark:text-teal-300">
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="animate-live-ping absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600 dark:bg-teal-400" />
      </span>
      <span>Live proof: 132 AI crawlers muted, 0 fake alerts</span>
    </div>
  );
}

const TICKER_ITEMS = [
  { label: "Bengaluru, IN", meta: "google.com · 1m 22s · 100% scroll", tone: "human" },
  { label: "meta-webindexer", meta: "120 hits muted silently", tone: "bot" },
  { label: "Singapore, SG", meta: "google.com · 59s · Score 70", tone: "human" },
  { label: "Remote MCP", meta: "8 live tools for Cursor & Claude", tone: "neutral" },
  { label: "Lagos, NG", meta: "t.co · Mobile · 24s read", tone: "human" },
  { label: "HeadlessChrome", meta: "10 hits logged to AEO tab", tone: "bot" },
  { label: "Mühlacker, DE", meta: "1m 43s · 100% scroll", tone: "human" },
  { label: "QR + Expiry", meta: "Built into every Smart Link", tone: "neutral" },
];

export function LiveProofTicker() {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div
      aria-label="Live signal examples"
      className="relative w-full overflow-hidden border-y border-slate-900/8 bg-white/80 py-3 dark:border-slate-800/80 dark:bg-slate-900/40"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#FAFAF9] to-transparent dark:from-[#090D16]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#FAFAF9] to-transparent dark:from-[#090D16]" />
      <div className="animate-marquee gap-4 px-2">
        {items.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className="flex shrink-0 items-center gap-2 rounded-full border border-slate-900/8 bg-slate-50/90 px-3.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950/80"
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                item.tone === "human"
                  ? "bg-teal-500"
                  : item.tone === "bot"
                    ? "bg-amber-500"
                    : "bg-slate-400"
              }`}
            />
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {item.label}
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {item.meta}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
