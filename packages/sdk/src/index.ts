export type LinkTrailProperties = Record<string, unknown>;

declare global {
  interface Window {
    linktrail?: {
      track: (eventName: string, properties?: LinkTrailProperties) => void;
      getSessionId: () => string | null;
    };
  }
}

export const DEFAULT_LINKTRAIL_ORIGIN = "https://linktrail.damisile.name.ng";

/**
 * Tracks a custom behavioral event via the embedded LinkTrail script.
 * Safe to call during SSR (no-ops when `window` is undefined).
 */
export function track(
  eventName: string,
  properties?: LinkTrailProperties
): void {
  if (typeof window === "undefined") {
    return;
  }
  window.linktrail?.track(eventName, properties);
}

/**
 * Returns the current stitched LinkTrail session ID, or null if unavailable.
 */
export function getSessionId(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.linktrail?.getSessionId() ?? null;
}

/**
 * Returns the script URL to embed in your HTML/layout.
 * Pass `firstParty: true` when using `withLinkTrailRewrites()` in Next.js.
 */
export function getScriptSrc(options?: {
  origin?: string;
  firstParty?: boolean;
}): string {
  if (options?.firstParty) {
    return "/s.js";
  }
  const base = (options?.origin ?? DEFAULT_LINKTRAIL_ORIGIN).replace(
    /\/+$/,
    ""
  );
  return `${base}/s.js`;
}
