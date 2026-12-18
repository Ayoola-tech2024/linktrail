export interface RawEventRow {
  id: string;
  session_id: string;
  link_id: string | null;
  event_name: string;
  site: string | null;
  path: string | null;
  properties: Record<string, unknown> | null;
  country: string | null;
  city: string | null;
  device: string | null;
  is_bot: boolean;
  created_at: string;
  link_slug?: string | null;
  link_source?: string | null;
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
  location: string;
  device: string;
  source: string;
  items: TimelineItem[];
}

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

  if (ev.event_name.startsWith("scroll_")) {
    const pct = ev.event_name.replace("scroll_", "");
    return {
      id: ev.id,
      time,
      sentence: `Scrolled ${pct}% down ${ev.path || "page"}`,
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
    isConversion: true,
  };
}

/**
 * Groups chronological human events by session_id into plain-English timelines,
 * ordered by most recent activity first.
 */
export function buildSessionTimelines(
  events: RawEventRow[],
  maxSessions = 25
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

    const items = sorted.map((ev) => {
      const isFirstPv = ev.event_name === "pageview" && !seenPageview;
      if (ev.event_name === "pageview") seenPageview = true;
      return describeEvent(ev, isFirstPv);
    });

    const sourceEvent = sorted.find((e) => e.link_source || e.properties?.source_tag);
    const source =
      sourceEvent?.link_source ||
      (typeof sourceEvent?.properties?.source_tag === "string"
        ? sourceEvent.properties.source_tag
        : "Direct");

    narratives.push({
      sessionId,
      startedAt: last.created_at,
      location: formatLocation(first.city, first.country),
      device: first.device || "Desktop",
      source,
      items,
    });
  }

  narratives.sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );

  return narratives.slice(0, maxSessions);
}
