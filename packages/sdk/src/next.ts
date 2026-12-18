export interface LinkTrailRewrite {
  source: string;
  destination: string;
}

/**
 * Returns Next.js `rewrites()` entries that proxy LinkTrail's script (`/s.js`)
 * and ingestion endpoint (`/ingest`) through your own domain, preventing
 * ad-blocker and privacy extension false positives.
 */
export function withLinkTrailRewrites(
  linktrailOrigin = "https://linktrail.damisile.name.ng"
): LinkTrailRewrite[] {
  const base = linktrailOrigin.replace(/\/+$/, "");
  return [
    { source: "/s.js", destination: `${base}/s.js` },
    { source: "/ingest", destination: `${base}/ingest` },
  ];
}
