"use client";

import { useCallback, useEffect, useState } from "react";

interface TourStep {
  target: string;
  title: string;
  body: string;
  tip?: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    target: "tour-kpi",
    title: "Your live numbers at a glance",
    body: "Once people start clicking your links or visiting your site, you'll see real human visitors here—preview bots from WhatsApp, LinkedIn, and Twitter are filtered out automatically.",
  },
  {
    target: "tour-embed",
    title: "Step 1: Paste this 1 line on your site",
    body: "Click 'Copy Script Tag' and paste it into your website header (Shopify, WordPress, Webflow, Carrd, or Next.js). It lets LinkTrail see scrolls, time on page, and button clicks.",
    tip: "Skip this if you only want to track link clicks for now.",
  },
  {
    target: "tour-create-link",
    title: "Step 2: Create a Smart Link",
    body: "1) Pick a short link name, 2) paste the page you want people to open, and 3) add a label for where you'll share it (like instagram or whatsapp)—then hit Create.",
  },
  {
    target: "tour-links-list",
    title: "Step 3: Copy and share your link",
    body: "Your new short links show up here. Hit 'Copy' and drop the link into your IG bio, WhatsApp status, email signature, or ads. Toggle 'Alerts On' to get pinged on clicks.",
  },
  {
    target: "tour-timelines",
    title: "Step 4: Read the full story here",
    body: "Instead of confusing charts, every real visit appears here in plain English—where they came from, how far they scrolled, how long they stayed, and what they clicked.",
  },
];

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface DashboardTourProps {
  open: boolean;
  onClose: () => void;
}

export function DashboardTour({ open, onClose }: DashboardTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1024, height: 768 });

  const currentStep = TOUR_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const measureTarget = useCallback(() => {
    const step = TOUR_STEPS[stepIndex];
    if (!step) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ width: vw, height: vh });

    const el = document.querySelector(`[data-tour="${step.target}"]`);
    if (!el) {
      setRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const pad = vw < 640 ? 6 : 8;
    setRect({
      top: Math.max(8, r.top - pad),
      left: Math.max(8, r.left - pad),
      width: Math.min(vw - 16, r.width + pad * 2),
      height: Math.min(vh - 16, r.height + pad * 2),
    });
  }, [stepIndex]);

  useEffect(() => {
    if (!open) return;

    const step = TOUR_STEPS[stepIndex];
    const el = step
      ? document.querySelector(`[data-tour="${step.target}"]`)
      : null;

    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    const timer1 = window.setTimeout(measureTarget, 80);
    const timer2 = window.setTimeout(measureTarget, 380);

    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, { passive: true });

    return () => {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget);
    };
  }, [open, stepIndex, measureTarget]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        if (isLast) onClose();
        else setStepIndex((i) => i + 1);
      }
      if (e.key === "ArrowLeft" && !isFirst) {
        setStepIndex((i) => i - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, isFirst, isLast, onClose]);

  const handleClose = () => {
    setStepIndex(0);
    onClose();
  };

  if (!open || !currentStep) return null;

  const isMobile = viewport.width < 640;
  const cardWidth = isMobile ? viewport.width - 24 : 340;
  const estimatedCardHeight = 220;

  let cardTop = Math.max(16, (viewport.height - estimatedCardHeight) / 2);
  let cardLeft = Math.max(12, (viewport.width - cardWidth) / 2);
  let arrowSide: "top" | "bottom" | "none" = "none";
  let arrowLeft = cardWidth / 2;

  if (rect) {
    const spaceBelow = viewport.height - (rect.top + rect.height);
    const spaceAbove = rect.top;

    if (spaceBelow >= estimatedCardHeight + 24 || spaceBelow >= spaceAbove) {
      cardTop = Math.min(
        viewport.height - estimatedCardHeight - 16,
        rect.top + rect.height + 16
      );
      arrowSide = "top";
    } else {
      cardTop = Math.max(16, rect.top - estimatedCardHeight - 16);
      arrowSide = "bottom";
    }

    if (isMobile) {
      cardLeft = 12;
    } else {
      const idealLeft = rect.left + rect.width / 2 - cardWidth / 2;
      cardLeft = Math.min(
        viewport.width - cardWidth - 16,
        Math.max(16, idealLeft)
      );
    }

    const targetCenterX = rect.left + rect.width / 2;
    arrowLeft = Math.min(cardWidth - 28, Math.max(20, targetCenterX - cardLeft));
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-step-title"
    >
      {/* Clickable dimmer backdrop (used when spotlight rect isn't ready yet) */}
      {!rect && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-[1px]"
          onClick={handleClose}
        />
      )}

      {/* Spotlight cutout overlay */}
      {rect && (
        <>
          <div
            aria-hidden="true"
            onClick={handleClose}
            style={{
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              boxShadow: "0 0 0 9999px rgba(9, 13, 22, 0.72)",
            }}
            className="pointer-events-none fixed rounded-2xl ring-2 ring-teal-400 transition-all duration-300 ease-out"
          />
          {/* Subtle click shield outside card */}
          <div
            className="fixed inset-0"
            onClick={handleClose}
            aria-hidden="true"
          />
        </>
      )}

      {/* Floating Coachmark Card */}
      <div
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
        }}
        className="fixed z-10 rounded-2xl border border-slate-900/10 bg-white p-5 shadow-2xl transition-all duration-300 ease-out dark:border-slate-700 dark:bg-slate-900"
      >
        {arrowSide === "top" && (
          <span
            aria-hidden="true"
            style={{ left: arrowLeft }}
            className="absolute -top-2 h-4 w-4 -translate-x-1/2 rotate-45 border-l border-t border-slate-900/10 bg-white dark:border-slate-700 dark:bg-slate-900"
          />
        )}
        {arrowSide === "bottom" && (
          <span
            aria-hidden="true"
            style={{ left: arrowLeft }}
            className="absolute -bottom-2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-slate-900/10 bg-white dark:border-slate-700 dark:bg-slate-900"
          />
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Step {stepIndex + 1} of {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="text-xs font-medium text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-slate-200"
          >
            Skip
          </button>
        </div>

        <h3
          id="tour-step-title"
          className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-50"
        >
          {currentStep.title}
        </h3>
        <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {currentStep.body}
        </p>
        {currentStep.tip && (
          <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-500 dark:bg-slate-800/80 dark:text-slate-400">
            {currentStep.tip}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {TOUR_STEPS.map((s, idx) => (
              <span
                key={s.target}
                className={`h-1.5 rounded-full transition-all ${
                  idx === stepIndex
                    ? "w-4 bg-teal-600 dark:bg-teal-400"
                    : "w-1.5 bg-slate-200 dark:bg-slate-700"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => i - 1)}
                className="inline-flex h-8 items-center rounded-lg border border-slate-900/12 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Back
              </button>
            )}
            <button
              type="button"
              id="tour-next-btn"
              onClick={() => {
                if (isLast) handleClose();
                else setStepIndex((i) => i + 1);
              }}
              className="inline-flex h-8 items-center rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {isLast ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
