export type TrueTrafficProperties = Record<string, unknown>;
declare global {
    interface Window {
        linktrail?: {
            track: (eventName: string, properties?: TrueTrafficProperties) => void;
            getSessionId: () => string | null;
        };
    }
}
export declare const DEFAULT_TRUETRAFFIC_ORIGIN = "https://truetraffic.damisile.name.ng";
/**
 * Tracks a custom behavioral event via the embedded TrueTraffic script.
 * Safe to call during SSR (no-ops when `window` is undefined).
 */
export declare function track(eventName: string, properties?: TrueTrafficProperties): void;
/**
 * Returns the current stitched TrueTraffic session ID, or null if unavailable.
 */
export declare function getSessionId(): string | null;
/**
 * Returns the script URL to embed in your HTML/layout.
 * Pass `firstParty: true` when using `withTrueTrafficRewrites()` in Next.js.
 */
export declare function getScriptSrc(options?: {
    origin?: string;
    firstParty?: boolean;
}): string;
