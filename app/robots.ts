import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://truetraffic.damisile.name.ng";

  const allowPaths = [
    "/",
    "/vs/posthog",
    "/vs/bitly",
    "/mcp",
    "/ai-crawler-tracking",
    "/privacy",
    "/terms",
    "/login",
    "/signup",
    "/llms.txt",
    "/llms-full.txt",
  ];
  const disallowPaths = ["/admin", "/dashboard", "/api/", "/r/"];

  return {
    rules: [
      {
        userAgent: "*",
        allow: allowPaths,
        disallow: disallowPaths,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "Applebot-Extended",
        ],
        allow: allowPaths,
        disallow: disallowPaths,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
