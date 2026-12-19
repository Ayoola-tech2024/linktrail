import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { classifyRequest, isBotUserAgent, parseDevice } from "@/lib/bot";
import {
  computeHumanScore,
  detectAiReferral,
  extractAttribution,
} from "@/lib/attribution";
import { buildRedirectUrl, decodeEdgeHeader } from "@/lib/redirect";
import { buildSessionTimelines, type RawEventRow } from "@/lib/timeline";
import {
  CreateLinkSchema,
  EventIngestSchema,
  SlugSchema,
} from "@/lib/types";
import { isWithinQuietHours, shouldSendAlert } from "@/lib/notify";

describe("lib/bot — multi-layer bot & AI crawler classifier", () => {
  it("classifies AI crawlers accurately", () => {
    const cases: Array<[string, string]> = [
      ["Meta-ExternalAgent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)", "Meta-ExternalAgent"],
      ["Mozilla/5.0 AppleWebKit/537.36 (compatible; GPTBot/1.2; +https://openai.com/gptbot)", "GPTBot"],
      ["ClaudeBot/1.0 (+https://support.anthropic.com/)", "ClaudeBot"],
      ["Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)", "PerplexityBot"],
      ["Mozilla/5.0 (compatible; Bytespider; https://zhanzhang.toutiao.com/)", "Bytespider"],
    ];

    for (const [ua, expectedName] of cases) {
      const res = classifyRequest({ userAgent: ua });
      assert.equal(res.isBot, true, `expected bot for ${ua}`);
      assert.equal(res.botCategory, "ai_crawler");
      assert.equal(res.botName, expectedName);
      assert.equal(isBotUserAgent(ua), true);
      assert.equal(parseDevice(ua), "Bot");
    }
  });

  it("classifies generic bots, headless browsers, and empty UA", () => {
    assert.equal(classifyRequest({ userAgent: "" }).reason, "empty_ua");
    assert.equal(classifyRequest({ userAgent: null }).isBot, true);
    assert.equal(
      classifyRequest({ userAgent: "CustomCrawler/2.0 (crawl test)" }).isBot,
      true
    );
    assert.equal(
      classifyRequest({ userAgent: "MySpider/1.0 spider" }).isBot,
      true
    );
    assert.equal(
      classifyRequest({ userAgent: "MySuperBot/1.0" }).isBot,
      true
    );
    assert.equal(
      classifyRequest({ userAgent: "AcmeCrawler/2.0" }).isBot,
      true
    );
    assert.equal(
      classifyRequest({ userAgent: "DataScraper/1.0" }).isBot,
      true
    );
    const bareCurl = classifyRequest({ userAgent: "curl" });
    assert.equal(bareCurl.isBot, true);
    assert.equal(bareCurl.botName, "curl");
    assert.equal(bareCurl.botCategory, "http_client");
    assert.equal(
      classifyRequest({
        userAgent: "Mozilla/5.0 HeadlessChrome/120.0.0.0 Safari/537.36",
      }).botCategory,
      "headless"
    );
    assert.equal(
      classifyRequest({
        userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
        webdriver: true,
      }).reason,
      "webdriver_signal"
    );
  });

  it("flags datacenter ASNs without falsely marking real UA as hard bot", () => {
    const res = classifyRequest({
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
      asn: "AS32934",
      acceptLanguage: "en-US,en;q=0.9",
    });
    assert.equal(res.isBot, false);
    assert.equal(res.isDatacenterAsn, true);
    assert.equal(res.botCategory, "datacenter_suspicious");
  });

  it("allows real human Chrome/Safari UAs and parses device categories", () => {
    const desktopUa =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";
    const mobileUa =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
    const tabletUa =
      "Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/604.1";

    const human = classifyRequest({
      userAgent: desktopUa,
      asn: "37148",
      acceptLanguage: "en-NG,en;q=0.9",
    });
    assert.equal(human.isBot, false);
    assert.equal(human.botCategory, "human");
    assert.equal(human.isDatacenterAsn, false);

    assert.equal(parseDevice(desktopUa), "Desktop");
    assert.equal(parseDevice(mobileUa), "Mobile");
    assert.equal(parseDevice(tabletUa), "Tablet");
  });
});

describe("lib/attribution — referrer, UTMs, AI referrals & human score", () => {
  it("extracts referrer host, UTMs, ref param, and AI referral engines", () => {
    const attr = extractAttribution({
      referrer: "https://www.chatgpt.com/c/abc123",
      path: "/blog/a2a?utm_source=x&utm_medium=social&utm_campaign=launch&ref=founder",
      site: "damisile.name.ng",
    });

    assert.equal(attr.referrerHost, "chatgpt.com");
    assert.equal(attr.isAiReferral, true);
    assert.equal(attr.aiReferralEngine, "ChatGPT");
    assert.equal(attr.utmSource, "x");
    assert.equal(attr.utmMedium, "social");
    assert.equal(attr.utmCampaign, "launch");
    assert.equal(attr.refParam, "founder");
  });

  it("filters self-referrals and detects Perplexity / Claude AI referrals", () => {
    const selfRef = extractAttribution({
      referrer: "https://www.damisile.name.ng/projects",
      site: "damisile.name.ng",
    });
    assert.equal(selfRef.referrer, null);
    assert.equal(selfRef.referrerHost, null);

    const schemeSelfRef = extractAttribution({
      referrer: "https://damisile.name.ng/blog",
      site: "https://damisile.name.ng/blog",
    });
    assert.equal(schemeSelfRef.referrer, null);
    assert.equal(schemeSelfRef.referrerHost, null);

    assert.equal(detectAiReferral("perplexity.ai"), "Perplexity");
    assert.equal(detectAiReferral("www.claude.ai"), "Claude");
    assert.equal(detectAiReferral("github.com"), null);
  });

  it("keeps computeHumanScore bounded between 0 and 100", () => {
    const low = computeHumanScore({
      hasAcceptLanguage: false,
      webdriver: true,
      isDatacenterAsn: true,
    });
    assert.equal(low, 0);

    const high = computeHumanScore({
      hasAcceptLanguage: true,
      isVerifiedSignal: true,
      hasPointerOrKey: true,
      hasScroll: true,
      maxScroll: 75,
      dwellMs: 15_000,
      pageviews: 3,
    });
    assert.equal(high, 100);
    assert.ok(high >= 0 && high <= 100);
  });
});

describe("lib/redirect — safe URL building and edge header decoding", () => {
  it("preserves query params, injects __pl, and rejects non-http protocols", () => {
    const incoming = new URLSearchParams("utm_source=linkedin&__pl=stale");
    const built = buildRedirectUrl(
      "https://damisile.name.ng/projects?ref=gh",
      incoming,
      "sess-12345678"
    );
    assert.ok(built);
    const parsed = new URL(built);
    assert.equal(parsed.searchParams.get("ref"), "gh");
    assert.equal(parsed.searchParams.get("utm_source"), "linkedin");
    assert.equal(parsed.searchParams.get("__pl"), "sess-12345678");

    assert.equal(
      buildRedirectUrl("javascript:alert(1)", new URLSearchParams(), "sess-123"),
      null
    );
    assert.equal(
      buildRedirectUrl("data:text/html,hi", new URLSearchParams(), "sess-123"),
      null
    );
  });

  it("decodes URL-encoded edge headers and handles malformed input safely", () => {
    assert.equal(decodeEdgeHeader("San%20Francisco"), "San Francisco");
    assert.equal(decodeEdgeHeader("%E0%A4%A"), "%E0%A4%A");
    assert.equal(decodeEdgeHeader(null), null);
  });
});

describe("lib/timeline — source derivation, conversions, and compaction", () => {
  it("derives session source, excludes human_verified from conversions, and compacts scroll/dwell", () => {
    const events: RawEventRow[] = [
      {
        id: "1",
        session_id: "s-1",
        link_id: null,
        event_name: "pageview",
        site: "damisile.name.ng",
        path: "/blog",
        properties: {},
        country: "US",
        city: "Austin",
        device: "Desktop",
        is_bot: false,
        referrer_host: "perplexity.ai",
        created_at: "2026-12-19T08:00:00Z",
      },
      {
        id: "2",
        session_id: "s-1",
        link_id: null,
        event_name: "human_verified",
        site: "damisile.name.ng",
        path: "/blog",
        properties: { signal_trigger: "scroll", dwell_ms: 3500 },
        country: "US",
        city: "Austin",
        device: "Desktop",
        is_bot: false,
        human_score: 75,
        created_at: "2026-12-19T08:00:04Z",
      },
      {
        id: "3",
        session_id: "s-1",
        link_id: null,
        event_name: "scroll_25",
        site: "damisile.name.ng",
        path: "/blog",
        properties: {},
        country: "US",
        city: "Austin",
        device: "Desktop",
        is_bot: false,
        created_at: "2026-12-19T08:00:10Z",
      },
      {
        id: "4",
        session_id: "s-1",
        link_id: null,
        event_name: "scroll_75",
        site: "damisile.name.ng",
        path: "/blog",
        properties: {},
        country: "US",
        city: "Austin",
        device: "Desktop",
        is_bot: false,
        created_at: "2026-12-19T08:00:20Z",
      },
      {
        id: "5",
        session_id: "s-1",
        link_id: null,
        event_name: "dwell",
        site: "damisile.name.ng",
        path: "/blog",
        properties: { dwell_ms: 5000 },
        country: "US",
        city: "Austin",
        device: "Desktop",
        is_bot: false,
        created_at: "2026-12-19T08:00:25Z",
      },
      {
        id: "6",
        session_id: "s-1",
        link_id: null,
        event_name: "dwell",
        site: "damisile.name.ng",
        path: "/blog",
        properties: { dwell_ms: 7000 },
        country: "US",
        city: "Austin",
        device: "Desktop",
        is_bot: false,
        created_at: "2026-12-19T08:00:32Z",
      },
    ];

    const timelines = buildSessionTimelines(events, 10);
    assert.equal(timelines.length, 1);
    const t = timelines[0];
    assert.equal(t.source, "Perplexity");
    assert.equal(t.aiReferralEngine, "Perplexity");
    assert.equal(t.isHumanVerified, true);
    assert.equal(t.humanScore, 75);
    assert.equal(t.hasConversion, false);
    assert.equal(t.maxScroll, 75);
    assert.equal(t.totalDwellLabel, "12s");
    // pageview + human_verified + compacted scroll + compacted dwell = 4
    assert.equal(t.items.length, 4);
    assert.equal(t.items[2].sentence, "Scrolled up to 75% on /blog");
    assert.equal(t.items[3].sentence, "Spent 12s actively reading");
  });
});

describe("lib/types — Zod schemas", () => {
  it("lowercases and validates slugs", () => {
    assert.equal(SlugSchema.parse("Shop-Drop_1"), "shop-drop_1");
    assert.equal(SlugSchema.safeParse("bad slug!").success, false);
    assert.equal(SlugSchema.safeParse("").success, false);
  });

  it("validates CreateLinkSchema and EventIngestSchema new attribution fields", () => {
    const link = CreateLinkSchema.parse({
      slug: "My-Link",
      destination_url: "https://example.com/landing",
      source_tag: "linkedin",
    });
    assert.equal(link.slug, "my-link");
    assert.equal(link.notify_on_click, false);

    const event = EventIngestSchema.parse({
      session_id: "sess-abcdef1234",
      event_name: "human_verified",
      referrer: "https://chatgpt.com",
      utm_source: "chatgpt",
      utm_medium: "ai",
      utm_campaign: "discovery",
      ref_param: "founder",
      webdriver: false,
      screen: "1440x900",
      language: "en-US",
      timezone: "Africa/Lagos",
      properties: { signal_trigger: "scroll", dwell_ms: 3200 },
    });
    assert.equal(event.utm_source, "chatgpt");
    assert.equal(event.webdriver, false);
    assert.equal(event.timezone, "Africa/Lagos");
  });
});

describe("lib/notify — quiet hours and alert eligibility", () => {
  it("handles same-day and overnight quiet hours wrap-around", () => {
    const overnight = {
      quietHoursStart: 23,
      quietHoursEnd: 7,
      timezone: "UTC",
    };
    assert.equal(
      isWithinQuietHours(overnight, new Date("2026-12-19T23:30:00Z")),
      true
    );
    assert.equal(
      isWithinQuietHours(overnight, new Date("2026-12-19T06:59:00Z")),
      true
    );
    assert.equal(
      isWithinQuietHours(overnight, new Date("2026-12-19T12:00:00Z")),
      false
    );

    const daytime = {
      quietHoursStart: 9,
      quietHoursEnd: 17,
      timezone: "UTC",
    };
    assert.equal(
      isWithinQuietHours(daytime, new Date("2026-12-19T10:00:00Z")),
      true
    );
    assert.equal(
      isWithinQuietHours(daytime, new Date("2026-12-19T18:00:00Z")),
      false
    );
  });

  it("alerts only on human_verified, conversions, or explicit notifyOnClick", () => {
    assert.equal(
      shouldSendAlert({ eventName: "pageview", sessionId: "s1", isBot: false }),
      false
    );
    assert.equal(
      shouldSendAlert({
        eventName: "human_verified",
        sessionId: "s1",
        isBot: false,
      }),
      true
    );
    assert.equal(
      shouldSendAlert({
        eventName: "human_verified",
        sessionId: "s1",
        isBot: true,
      }),
      false
    );
    assert.equal(
      shouldSendAlert({
        eventName: "download_cv",
        sessionId: "s1",
        isBot: false,
      }),
      true
    );
  });
});
