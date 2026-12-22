export interface TrueTrafficRewrite {
  source: string;
  destination: string;
}

/**
 * Returns Next.js `rewrites()` entries that proxy TrueTraffic's script (`/s.js`)
 * and ingestion endpoint (`/ingest`) through your own domain, preventing
 * ad-blocker and privacy extension false positives.
 */
export function withTrueTrafficRewrites(
  linktrailOrigin = "https://truetraffic.damisile.name.ng"
): TrueTrafficRewrite[] {
  const base = linktrailOrigin.replace(/\/+$/, "");
  return [
    { source: "/s.js", destination: `${base}/s.js` },
    { source: "/ingest", destination: `${base}/ingest` },
  ];
}
