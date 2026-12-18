export type LinkTrailProperties = Record<string, unknown>;
declare global {
    interface Window {
        linktrail?: {
            track: (eventName: string, properties?: LinkTrailProperties) => void;
            getSessionId: () => string | null;
        };
    }
}
export declare const DEFAULT_LINKTRAIL_ORIGIN = "https://linktrail.damisile.name.ng";
/**
 * Tracks a custom behavioral event via the embedded LinkTrail script.
 * Safe to call during SSR (no-ops when `window` is undefined).
 */
export declare function track(eventName: string, properties?: LinkTrailProperties): void;
/**
 * Returns the current stitched LinkTrail session ID, or null if unavailable.
 */
export declare function getSessionId(): string | null;
/**
 * Returns the script URL to embed in your HTML/layout.
 * Pass `firstParty: true` when using `withLinkTrailRewrites()` in Next.js.
 */
export declare function getScriptSrc(options?: {
    origin?: string;
    firstParty?: boolean;
}): string;
