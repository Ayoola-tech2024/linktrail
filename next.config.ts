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
  async rewrites() {
    return [
      { source: "/s.js", destination: "/t.js" },
      { source: "/ingest", destination: "/api/event" },
      { source: "/api/pulse", destination: "/api/event" },
    ];
  },
};

export default nextConfig;
