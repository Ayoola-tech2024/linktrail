import { detectAiReferral } from "@/lib/attribution";

export interface RawEventRow {
  id: string;
  session_id: string;
  link_id: string | null;
  event_name: string;
  site: string | null;
  path: string | null;
  properties: Record<string, unknown> | null;
  country: string | null;
  region?: string | null;
  city: string | null;
  device: string | null;
  is_bot: boolean;
  created_at: string;
  link_slug?: string | null;
  link_source?: string | null;
  referrer?: string | null;
  referrer_host?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  ref_param?: string | null;
  human_score?: number | null;
}

export interface TimelineItem {
  id: string;
  time: string;
  sentence: string;
  detail?: string;
  isConversion: boolean;
}

export interface SessionNarrative {
  sessionId: string;
  startedAt: string;
  lastTime: string;
  location: string;
  device: string;
  source: string;
  rawEventCount: number;
  hasConversion: boolean;
  hasLinkClick: boolean;
  maxScroll: number;
  totalDwellLabel?: string;
  referrer?: string | null;
  referrerHost?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  refParam?: string | null;
  humanScore?: number | null;
  isHumanVerified?: boolean;
  aiReferralEngine?: string | null;
  items: TimelineItem[];
}

const NON_CONVERSION_EVENTS = new Set([
  "pageview",
  "link_click",
  "dwell",
  "human_verified",
  "heartbeat",
]);

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return "--:--";
  }
}

function formatDwell(ms: number): string {
  const totalSec = Math.max(1, Math.round(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

function formatLocation(city: string | null, country: string | null): string {
  const parts = [city, country].filter((p): p is string => Boolean(p && p.trim()));
  return parts.length > 0 ? parts.join(", ") : "Unknown location";
}

function parseScrollPct(eventName: string): number | null {
  if (!eventName.startsWith("scroll_")) return null;
  const num = Number(eventName.replace("scroll_", ""));
  return Number.isFinite(num) ? num : null;
}

function getPropString(
  props: Record<string, unknown> | null | undefined,
  key: string
): string | null {
  const val = props?.[key];
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  return trimmed || null;
}

function deriveReferrerHost(rawReferrer: string | null): string | null {
  if (!rawReferrer) return null;
  try {
    const parsed = new URL(rawReferrer);
    return parsed.hostname.toLowerCase().replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

function deriveSessionSource(sorted: RawEventRow[]): {
  source: string;
  referrer: string | null;
  referrerHost: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  refParam: string | null;
  aiReferralEngine: string | null;
} {
  let linkSource: string | null = null;
  let referrer: string | null = null;
  let referrerHost: string | null = null;
  let utmSource: string | null = null;
  let utmMedium: string | null = null;
  let utmCampaign: string | null = null;
  let refParam: string | null = null;

  for (const e of sorted) {
    if (!linkSource) {
      linkSource = e.link_source || getPropString(e.properties, "source_tag");
    }
    if (!utmSource) {
      utmSource = e.utm_source || getPropString(e.properties, "utm_source");
    }
    if (!utmMedium) {
      utmMedium = e.utm_medium || getPropString(e.properties, "utm_medium");
    }
    if (!utmCampaign) {
      utmCampaign = e.utm_campaign || getPropString(e.properties, "utm_campaign");
    }
    if (!refParam) {
      refParam =
        e.ref_param ||
        getPropString(e.properties, "ref_param") ||
        getPropString(e.properties, "ref");
    }
    if (!referrer) {
      referrer =
        e.referrer ||
        getPropString(e.properties, "referrer") ||
        getPropString(e.properties, "referer");
    }
    if (!referrerHost) {
      referrerHost = e.referrer_host || deriveReferrerHost(referrer);
    }
  }

  const aiReferralEngine = detectAiReferral(referrerHost);

  const source =
    linkSource ||
    utmSource ||
    refParam ||
    aiReferralEngine ||
    referrerHost ||
    "Direct";

  return {
    source,
    referrer,
    referrerHost,
    utmSource,
    utmMedium,
    utmCampaign,
    refParam,
    aiReferralEngine,
  };
}

function describeEvent(ev: RawEventRow, isFirstPageview: boolean): TimelineItem {
  const props = ev.properties ?? {};
  const time = formatTime(ev.created_at);

  if (ev.event_name === "link_click") {
    const source =
      ev.link_source ||
      (typeof props.source_tag === "string" ? props.source_tag : "Smart Link");
    const slug = ev.link_slug ? `/r/${ev.link_slug}` : ev.path || "";
    return {
      id: ev.id,
      time,
      sentence: `Clicked ${source} link${slug ? ` (${slug})` : ""}`,
      detail: ev.site || undefined,
      isConversion: false,
    };
  }

  if (ev.event_name === "pageview") {
    const path = ev.path || "/";
    return {
      id: ev.id,
      time,
      sentence: isFirstPageview ? `Landed on ${path}` : `Viewed ${path}`,
      detail: ev.site || undefined,
      isConversion: false,
    };
  }

  if (ev.event_name === "human_verified") {
    const trigger =
      typeof props.signal_trigger === "string" && props.signal_trigger.trim()
        ? props.signal_trigger.trim()
        : "engagement";
    const dwellMs =
      typeof props.dwell_ms === "number" && props.dwell_ms > 0
        ? props.dwell_ms
        : 0;
    return {
      id: ev.id,
      time,
      sentence: "Verified human visitor",
      detail: dwellMs > 0 ? `${trigger} · ${formatDwell(dwellMs)}` : trigger,
      isConversion: false,
    };
  }

  const pct = parseScrollPct(ev.event_name);
  if (pct !== null) {
    return {
      id: ev.id,
      time,
      sentence: `Scrolled up to ${pct}% on ${ev.path || "page"}`,
      isConversion: false,
    };
  }

  if (ev.event_name === "dwell") {
    const dwellMs =
      typeof props.dwell_ms === "number" ? props.dwell_ms : 0;
    return {
      id: ev.id,
      time,
      sentence: `Spent ${formatDwell(dwellMs)} actively reading`,
      detail: ev.path || undefined,
      isConversion: false,
    };
  }

  const label =
    typeof props.label === "string" && props.label.trim()
      ? props.label.trim()
      : undefined;

  return {
    id: ev.id,
    time,
    sentence: `Triggered ${ev.event_name}`,
    detail: label ? `"${label}" on ${ev.path || "/"}` : ev.path || undefined,
    isConversion: !NON_CONVERSION_EVENTS.has(ev.event_name),
  };
}

/**
 * Groups chronological human events by session_id into compact, plain-English
 * timelines. Consecutive scroll milestones and dwell pings on the same page
 * are merged so sessions stay clean and scannable instead of scrolling forever.
 */
export function buildSessionTimelines(
  events: RawEventRow[],
  maxSessions = 30
): SessionNarrative[] {
  const bySession = new Map<string, RawEventRow[]>();

  for (const ev of events) {
    if (ev.is_bot) continue;
    const list = bySession.get(ev.session_id) ?? [];
    list.push(ev);
    bySession.set(ev.session_id, list);
  }

  const narratives: SessionNarrative[] = [];

  for (const [sessionId, sessionEvents] of bySession.entries()) {
    const sorted = [...sessionEvents].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    let seenPageview = false;
    let maxScroll = 0;
    let totalDwellMs = 0;
    let hasConversion = false;
    let hasLinkClick = false;
    let isHumanVerified = false;
    let maxHumanScore: number | null = null;

    const compacted: {
      ev: RawEventRow;
      isFirstPv: boolean;
      scrollPct: number | null;
      dwellMs: number;
    }[] = [];

    for (const ev of sorted) {
      if (ev.event_name === "link_click") hasLinkClick = true;
      if (ev.event_name === "human_verified") isHumanVerified = true;
      if (typeof ev.human_score === "number" && Number.isFinite(ev.human_score)) {
        maxHumanScore =
          maxHumanScore === null
            ? ev.human_score
            : Math.max(maxHumanScore, ev.human_score);
      }

      if (ev.event_name === "heartbeat") {
        continue;
      }

      const scrollPct = parseScrollPct(ev.event_name);
      if (scrollPct !== null) {
        if (scrollPct > maxScroll) maxScroll = scrollPct;
        const prev = compacted[compacted.length - 1];
        if (
          prev &&
          prev.scrollPct !== null &&
          (prev.ev.path || "/") === (ev.path || "/")
        ) {
          prev.scrollPct = Math.max(prev.scrollPct, scrollPct);
          prev.ev = { ...prev.ev, event_name: `scroll_${prev.scrollPct}`, created_at: ev.created_at };
          continue;
        }
        compacted.push({ ev, isFirstPv: false, scrollPct, dwellMs: 0 });
        continue;
      }

      if (ev.event_name === "dwell") {
        const ms =
          typeof ev.properties?.dwell_ms === "number" ? ev.properties.dwell_ms : 0;
        totalDwellMs += ms;
        const prev = compacted[compacted.length - 1];
        if (
          prev &&
          prev.ev.event_name === "dwell" &&
          (prev.ev.path || "/") === (ev.path || "/")
        ) {
          prev.dwellMs += ms;
          prev.ev = {
            ...prev.ev,
            created_at: ev.created_at,
            properties: { ...(prev.ev.properties ?? {}), dwell_ms: prev.dwellMs },
          };
          continue;
        }
        compacted.push({ ev, isFirstPv: false, scrollPct: null, dwellMs: ms });
        continue;
      }

      const isFirstPv = ev.event_name === "pageview" && !seenPageview;
      if (ev.event_name === "pageview") seenPageview = true;
      if (!NON_CONVERSION_EVENTS.has(ev.event_name)) {
        hasConversion = true;
      }

      compacted.push({ ev, isFirstPv, scrollPct: null, dwellMs: 0 });
    }

    const items = compacted.map((entry) =>
      describeEvent(entry.ev, entry.isFirstPv)
    );

    const attribution = deriveSessionSource(sorted);

    narratives.push({
      sessionId,
      startedAt: last.created_at,
      lastTime: formatTime(last.created_at),
      location: formatLocation(first.city, first.country),
      device: first.device || "Desktop",
      source: attribution.source,
      rawEventCount: sorted.length,
      hasConversion,
      hasLinkClick,
      maxScroll,
      totalDwellLabel: totalDwellMs >= 1000 ? formatDwell(totalDwellMs) : undefined,
      referrer: attribution.referrer,
      referrerHost: attribution.referrerHost,
      utmSource: attribution.utmSource,
      utmMedium: attribution.utmMedium,
      utmCampaign: attribution.utmCampaign,
      refParam: attribution.refParam,
      humanScore: maxHumanScore,
      isHumanVerified,
      aiReferralEngine: attribution.aiReferralEngine,
      items,
    });
  }

  narratives.sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );

  return narratives.slice(0, maxSessions);
}
