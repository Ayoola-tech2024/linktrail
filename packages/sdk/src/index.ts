export type TrueTrafficProperties = Record<string, unknown>;

declare global {
  interface Window {
    linktrail?: {
      track: (eventName: string, properties?: TrueTrafficProperties) => void;
      getSessionId: () => string | null;
    };
  }
}

export const DEFAULT_TRUETRAFFIC_ORIGIN = "https://truetraffic.damisile.name.ng";

/**
 * Tracks a custom behavioral event via the embedded TrueTraffic script.
 * Safe to call during SSR (no-ops when `window` is undefined).
 */
export function track(
  eventName: string,
  properties?: TrueTrafficProperties
): void {
  if (typeof window === "undefined") {
    return;
  }
  window.linktrail?.track(eventName, properties);
}

/**
 * Returns the current stitched TrueTraffic session ID, or null if unavailable.
 */
export function getSessionId(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.linktrail?.getSessionId() ?? null;
}

/**
 * Returns the script URL to embed in your HTML/layout.
 * Pass `firstParty: true` when using `withTrueTrafficRewrites()` in Next.js.
 */
export function getScriptSrc(options?: {
  origin?: string;
  firstParty?: boolean;
}): string {
  if (options?.firstParty) {
    return "/s.js";
  }
  const base = (options?.origin ?? DEFAULT_TRUETRAFFIC_ORIGIN).replace(
    /\/+$/,
    ""
  );
  return `${base}/s.js`;
}
