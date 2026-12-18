export interface LinkTrailRewrite {
    source: string;
    destination: string;
}
/**
 * Returns Next.js `rewrites()` entries that proxy LinkTrail's script (`/s.js`)
 * and ingestion endpoint (`/ingest`) through your own domain, preventing
 * ad-blocker and privacy extension false positives.
 */
export declare function withLinkTrailRewrites(linktrailOrigin?: string): LinkTrailRewrite[];
