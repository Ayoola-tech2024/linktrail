import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    const legacyHost = [{ type: "host" as const, value: "linktrail.damisile.name.ng" }];
    return [
      {
        source: "/",
        has: legacyHost,
        destination: "https://truetraffic.damisile.name.ng/",
        permanent: true,
      },
      {
        // Canonicalize human-browsed pages from legacy linktrail subdomain to truetraffic,
        // while leaving /ingest, /s.js, /t.js, /r/*, and /api/* untouched to avoid CORS breakage
        // on existing client embeds and short links.
        source: "/:path((?!ingest(?:/|$)|s\\.js$|t\\.js$|r(?:/|$)|api(?:/|$)).+)",
        has: legacyHost,
        destination: "https://truetraffic.damisile.name.ng/:path",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/s.js", destination: "/t.js" },
      { source: "/ingest", destination: "/api/event" },
      { source: "/api/pulse", destination: "/api/event" },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
