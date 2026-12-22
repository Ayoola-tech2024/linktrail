export interface TrueTrafficRewrite {
    source: string;
    destination: string;
}
/**
 * Returns Next.js `rewrites()` entries that proxy TrueTraffic's script (`/s.js`)
 * and ingestion endpoint (`/ingest`) through your own domain, preventing
 * ad-blocker and privacy extension false positives.
 */
export declare function withTrueTrafficRewrites(linktrailOrigin?: string): TrueTrafficRewrite[];
