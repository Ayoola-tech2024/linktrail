import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const CheckSchema = z.object({
  url: z.string().trim().min(3).max(256),
});

function normalizeUrl(raw: string): string | null {
  const withProto =
    raw.startsWith("http://") || raw.startsWith("https://")
      ? raw
      : `https://${raw}`;
  try {
    const u = new URL(withProto);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.origin;
  } catch {
    return null;
  }
}

async function safeFetchText(url: string): Promise<{ ok: boolean; status: number; text: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "TrueTraffic-AEO-Checker/1.0" },
    });
    const text = res.ok ? await res.text() : "";
    return { ok: res.ok, status: res.status, text };
  } catch {
    return { ok: false, status: 0, text: "" };
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = CheckSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid domain or URL." }, { status: 400 });
  }

  const origin = normalizeUrl(parsed.data.url);
  if (!origin) {
    return NextResponse.json({ error: "Invalid URL." }, { status: 400 });
  }

  const [home, robots, llms, sitemap] = await Promise.all([
    safeFetchText(origin),
    safeFetchText(`${origin}/robots.txt`),
    safeFetchText(`${origin}/llms.txt`),
    safeFetchText(`${origin}/sitemap.xml`),
  ]);

  const hasJsonLd = /application\/ld\+json/i.test(home.text);
  const hasCanonical = /rel=["']canonical["']/i.test(home.text);
  const hasOg = /property=["']og:title["']/i.test(home.text);
  const allowsAiBots =
    robots.ok &&
    (/OAI-SearchBot|GPTBot|ClaudeBot|PerplexityBot/i.test(robots.text) ||
      !/Disallow:\s*\//i.test(robots.text));

  let score = 0;
  if (home.ok) score += 20;
  if (robots.ok) score += 15;
  if (allowsAiBots) score += 15;
  if (sitemap.ok) score += 15;
  if (llms.ok) score += 15;
  if (hasJsonLd) score += 10;
  if (hasCanonical && hasOg) score += 10;

  return NextResponse.json({
    origin,
    score,
    checks: {
      reachable: home.ok,
      robotsTxt: robots.ok,
      allowsAiBots,
      sitemapXml: sitemap.ok,
      llmsTxt: llms.ok,
      jsonLd: hasJsonLd,
      canonicalAndOg: hasCanonical && hasOg,
    },
  });
}
