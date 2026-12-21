import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), "utf8");
}

const LIVE_MCP_TOOLS = [
  "list_links",
  "create_link",
  "update_link",
  "delete_link",
  "get_link_stats",
  "get_stats",
  "get_ai_crawler_stats",
  "get_recent_timelines",
] as const;

const STALE_LLMS_SIZE_PATTERN = /(?:<\s*2\s*KB|~\s*1\.9\s*KB|under[- ]?2\s*KB)/i;
const STALE_PAGE_SIZE_PATTERN = /(?:<\s*2\s*KB|Under-2\s*KB|Under\s+2\s*KB)/i;

const REQUIRED_SITEMAP_PATHS = [
  "/privacy",
  "/terms",
  "/llms-full.txt",
  "/vs/posthog",
  "/vs/bitly",
  "/mcp",
  "/ai-crawler-tracking",
] as const;

describe("AIO discovery files (llms.txt & llms-full.txt)", () => {
  for (const filePath of ["public/llms.txt", "public/llms-full.txt"]) {
    it(`${filePath} has no em dashes, no stale <2 KB claims, and lists all 8 live MCP tools`, () => {
      const content = readProjectFile(filePath);

      assert.equal(
        content.includes("—"),
        false,
        `${filePath} must not contain em dashes (—)`
      );
      assert.equal(
        STALE_LLMS_SIZE_PATTERN.test(content),
        false,
        `${filePath} must not contain stale <2 KB / ~1.9 KB / under-2 KB claims`
      );

      for (const tool of LIVE_MCP_TOOLS) {
        assert.equal(
          content.includes(tool),
          true,
          `${filePath} must list live MCP tool "${tool}"`
        );
      }
    });
  }
});

describe("Open Graph share image (public/og-image.png)", () => {
  it("exists as a valid PNG with 1200x630 dimensions in its IHDR header", () => {
    const ogPath = path.join(ROOT, "public/og-image.png");
    assert.equal(fs.existsSync(ogPath), true, "public/og-image.png must exist");

    const buf = fs.readFileSync(ogPath);
    assert.ok(buf.length >= 24, "PNG file must contain at least 24 bytes for signature + IHDR");

    // Verify 8-byte PNG signature: 89 50 4E 47 0D 0A 1A 0A
    const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.equal(
      buf.subarray(0, 8).equals(pngSignature),
      true,
      "public/og-image.png must have a valid PNG signature"
    );

    // Verify IHDR chunk type at bytes 12..16
    assert.equal(
      buf.subarray(12, 16).toString("ascii"),
      "IHDR",
      "First PNG chunk must be IHDR"
    );

    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    assert.equal(width, 1200, `Expected OG image width 1200, got ${width}`);
    assert.equal(height, 630, `Expected OG image height 630, got ${height}`);
  });
});

describe("SEO sitemap (app/sitemap.ts)", () => {
  it("includes all required discoverability, legal, and landing routes", () => {
    const content = readProjectFile("app/sitemap.ts");

    for (const route of REQUIRED_SITEMAP_PATHS) {
      assert.equal(
        content.includes(route),
        true,
        `app/sitemap.ts must reference "${route}"`
      );
    }
  });
});

describe("Core landing & layout copy hygiene", () => {
  for (const filePath of ["app/page.tsx", "app/layout.tsx"]) {
    it(`${filePath} contains no em dashes and no stale <2 KB claims`, () => {
      const content = readProjectFile(filePath);

      assert.equal(
        content.includes("—"),
        false,
        `${filePath} must not contain em dashes (—)`
      );
      assert.equal(
        STALE_PAGE_SIZE_PATTERN.test(content),
        false,
        `${filePath} must not contain stale <2 KB / Under-2 KB / Under 2 KB claims`
      );
    });
  }
});
