import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://linktrail.damisile.name.ng";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/signup", "/llms.txt", "/llms-full.txt"],
        disallow: ["/admin", "/dashboard", "/api/", "/r/"],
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
        allow: ["/", "/login", "/signup", "/llms.txt", "/llms-full.txt"],
        disallow: ["/admin", "/dashboard", "/api/", "/r/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
