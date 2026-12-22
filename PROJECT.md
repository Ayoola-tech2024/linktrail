# Project: TrueTraffic Commercial SaaS Upgrade

## Overview
Upgrade TrueTraffic from a lightweight link-tracker hobby app into a commercial-grade **Human Visitor Attribution + AI Crawler (AEO/GEO) Intelligence SaaS** that:
1. Eliminates bot/AI-crawler alert noise (Meta-ExternalAgent, GPTBot, ClaudeBot, PerplexityBot, Bytespider, datacenter ASNs, empty UAs).
2. Captures full first-touch & per-hit attribution (`document.referrer`, `referrer_host`, `utm_*`, `?ref=`, AI referral sources).
3. Fires Telegram/Discord alerts ONLY on verified human signals (scroll/pointer/touch/key or ≥3s visible tab dwell) or genuine conversions/human link clicks, with atomic per-session deduplication and per-workspace alert routing.
4. Silently logs AI crawlers and bots into a dedicated `public.crawler_events` table for AEO/GEO visibility without buzzing the user's phone.
5. Fixes a critical P0 multi-tenant auth bypass on `/admin`, hardens APIs & MCP server, adds automated unit tests, refactors the monolithic dashboard into a clean tabbed SaaS workspace, and upgrades the landing page with USD/NGN pricing and legal pages.

## Architecture
- **Frontend / App Router**: Next.js 16.5.3 (Turbopack, `cacheComponents: true`, `partialPrefetching: true`), React 19.3.1, Tailwind CSS v4.
- **Database**: Neon Serverless PostgreSQL (`@neondatabase/serverless`) via `lib/db.ts`. Backward-compatible idempotent schema in `db/schema.sql`.
- **Auth**: Neon Managed Better Auth (`@neon/auth`) + HMAC-signed super-admin fallback (`lib/auth.ts`).
- **Ingestion & Edge Tracking**: `public/t.js` (served at `/s.js`), `app/api/event/route.ts` (`/ingest`, `/api/pulse`), `app/r/[slug]/route.ts` (HTTP 307 redirect + `?__pl=<session_id>`).
- **Portfolio Integration**: `/home/antigravity/Ayoola-tech2024/Ayoola-Damisile` embeds `/s.js?k=1d1c4340-f00e-426b-9c14-724decf8b62c` across all 15 HTML pages and uses `data-pl-event` attributes. Must remain 100% backward-compatible.

## Code Layout
- `db/schema.sql` — idempotent PostgreSQL schema (events, links, users, workspaces, api_keys, crawler_events, sessions, workspace_settings)
- `public/t.js` — client tracking snippet (attribution + human-signal verification + backward-compatible `?k=` / `[data-pl-event]`)
- `lib/` — `bot.ts`, `attribution.ts`, `notify.ts`, `timeline.ts`, `types.ts`, `auth.ts`, `api-keys.ts`, `env.ts`, `db.ts`, `cors.ts`, `rate-limit.ts`, `redirect.ts`
- `app/api/` — `event/`, `admin/`, `auth/`, `keys/`, `links/`, `mcp/`, `health/`, `crawlers/`, `settings/`, `events/export/`
- `app/r/[slug]/route.ts` — Smart Redirect Engine
- `app/dashboard/page.tsx`, `app/admin/page.tsx`, `app/page.tsx`, `app/login/page.tsx`, `app/signup/page.tsx`, `app/privacy/page.tsx`, `app/terms/page.tsx`
- `components/` — `AdminDashboard.tsx` (tabbed container), `dashboard/` (`OverviewTab.tsx`, `SmartLinksTab.tsx`, `VisitorsFeedTab.tsx`, `AiCrawlersTab.tsx`, `SetupEmbedTab.tsx`, `SettingsTab.tsx`, `Charts.tsx`, `types.ts`), `McpPanel.tsx`, `DashboardTour.tsx`, `SessionPreview.tsx`, `AuthForm.tsx`, `AdminLogin.tsx`, `CopyAgentPromptButton.tsx`, `Logo.tsx`, `ThemeToggle.tsx`
- `tests/` — automated unit tests (`node --test`)
- `scripts/` — idempotent schema migration runner (never prints secrets)

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Structured Attribution Capture | Extract `referrer`, `referrer_host`, `utm_source/medium/campaign/term/content`, `ref`, `gclid/fbclid/twclid`, AI referral detection; persist first-touch in `sessionStorage` | M1 | ORIGINAL_REQUEST, survey_1 |
| 2 | Multi-Layer Bot & AI Crawler Classifier | Detect Meta-ExternalAgent, GPTBot, ClaudeBot, PerplexityBot, Bytespider, generic bot/crawl/spider, headless tools, empty UA, and datacenter ASNs via `x-vercel-ip-as-number` | M1 | ORIGINAL_REQUEST, survey_1 |
| 3 | Human-Signal Alert Gating | Emit `human_verified` only on scroll/pointermove/touchstart/keydown or ≥3s visible dwell; stop alerting on raw `pageview`; atomic session alert dedup | M1 | ORIGINAL_REQUEST, survey_1 |
| 4 | Silent AI Crawler Table (`crawler_events`) | Store bot/AI crawler hits in dedicated `public.crawler_events` table without buzzing Telegram/Discord | M1 | ORIGINAL_REQUEST, survey_1 |
| 5 | Atomic Sessions & Human Score (0–100) | Upsert `public.sessions` with behavioral + edge signals, score 0–100, and alert dedup timestamp | M1 | survey_1 |
| 6 | Per-Workspace Notification Routing & Rich Alerts | `public.workspace_settings`, per-owner Telegram/Discord routing (no cross-tenant leak), HTML Telegram alerts & Discord embeds with referrer/UTM/score, quiet hours | M1 | survey_1, survey_2, survey_3 |
| 7 | Timeline Attribution & Conversion Fix | `deriveSessionSource()` using referrer/UTM/ref/AI domains; exclude `human_verified` from conversions | M1 | survey_1, survey_2 |
| 8 | P0 `/admin` Auth Bypass Fix | Fix `isAdminAuthenticated()` to require `session?.role === "admin"`, redirect non-admins from `/admin` to `/dashboard` | M2 | survey_2 |
| 9 | Super-Admin `/api/keys` UUID Fix & `after()` | Prevent UUID cast crash for `"superadmin"`, wrap `last_used_at` update in `after()` | M2 | survey_2, survey_3 |
| 10 | New APIs (`health`, `crawlers`, `settings`, `events/export`) | Health check, AI crawler analytics endpoint, workspace alert settings + test alert, CSV/JSON export | M2 | survey_3 |
| 11 | Hardened MCP Server | Rate-limiting, `getAppOrigin()`, `update_link`, `get_ai_crawler_stats`, `get_link_stats`, date-range filtering, strict Zod validation, CORS `OPTIONS` | M2 | survey_3 |
| 12 | Security Headers & Unit Tests | Next.js security headers, ESLint ignore `packages/sdk/dist/**`, automated `tests/` suite via `npm test` | M2 | survey_3 |
| 13 | Tabbed Commercial Dashboard Refactor | Split `AdminDashboard.tsx` into 6 clean tabs (`Overview`, `Smart Links`, `Visitors & Feed`, `AI Crawlers / AEO`, `Setup & API`, `Alerts & Settings`) with SVG chart, time-range filter, DB error banner | M3 | survey_2 |
| 14 | Dashboard UX Fixes & Share Modal | Delete confirmation, inline edit/slug validation, error toasts, `last_used_at` in `McpPanel`, revoke confirmation, zero-external-call Share/Copy modal (short link, destination, Markdown, HTML), mobile-friendly header & `DashboardTour` update | M3 | survey_2 |
| 15 | SaaS Landing Page & Pricing (USD/NGN) | Replace 10-phase dev checklist with Pricing (Free vs Pro $5/mo / ₦5,000/mo), Live Alert Proof Card, AI Crawler AEO story, mobile nav, `SessionPreview` overflow fix | M4 | survey_2 |
| 16 | Legal Pages, README & Portfolio Sitemap | `/privacy`, `/terms`, updated `README.md` (Neon/MCP/AEO), add 5 missing HTML pages to `Ayoola-Damisile/sitemap.xml` | M4 | survey_2, survey_3 |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Core Tracking, Bot/AI Engine, Schema & Alerts | `db/schema.sql`, `lib/bot.ts`, `lib/attribution.ts`, `lib/types.ts`, `lib/notify.ts`, `lib/timeline.ts`, `public/t.js`, `app/api/event/route.ts`, `app/r/[slug]/route.ts`, `scripts/migrate-db.mjs` | none | DONE |
| M2 | Security Hotfixes, APIs, MCP Server & Tests | `lib/auth.ts`, `lib/api-keys.ts`, `lib/env.ts`, `app/admin/page.tsx`, `app/api/keys/*`, `app/api/health/`, `app/api/crawlers/`, `app/api/settings/`, `app/api/events/export/`, `app/api/mcp/route.ts`, `next.config.ts`, `eslint.config.mjs`, `package.json`, `tests/` | M1 | DONE |
| M3 | Tabbed Commercial Dashboard & AEO UI | `components/AdminDashboard.tsx`, `components/dashboard/*`, `components/McpPanel.tsx`, `components/DashboardTour.tsx`, `components/AdminLogin.tsx`, `components/AuthForm.tsx`, `app/dashboard/page.tsx`, `app/admin/page.tsx` | M1, M2 | DONE |
| M4 | Landing Page, Pricing, Legal, Docs & Portfolio | `app/page.tsx`, `components/SessionPreview.tsx`, `app/privacy/page.tsx`, `app/terms/page.tsx`, `README.md`, `Ayoola-Damisile/sitemap.xml` | M3 | DONE |

## Interface Contracts

### `lib/bot.ts` ↔ `app/api/event/route.ts` / `app/r/[slug]/route.ts`
- `export type BotCategory = "ai_crawler" | "search_engine" | "social_preview" | "monitoring" | "headless" | "http_client" | "datacenter_suspicious" | "human";`
- `export interface BotClassification { isBot: boolean; botName: string | null; botCategory: BotCategory; confidence: number; reason: string; isDatacenterAsn: boolean; }`
- `export function classifyRequest(input: { userAgent?: string | null; asn?: string | null; acceptLanguage?: string | null; secFetchMode?: string | null; webdriver?: boolean }): BotClassification`
- `export function isBotUserAgent(userAgent: string | null | undefined): boolean` (backward compatible)
- `export function parseDevice(userAgent: string | null | undefined): "Mobile" | "Tablet" | "Desktop" | "Bot"`

### `lib/attribution.ts` ↔ `app/api/event/route.ts` / `app/r/[slug]/route.ts` / `lib/timeline.ts`
- `export interface AttributionData { referrer: string | null; referrerHost: string | null; utmSource: string | null; utmMedium: string | null; utmCampaign: string | null; utmTerm: string | null; utmContent: string | null; refParam: string | null; isAiReferral: boolean; aiReferralEngine: string | null; }`
- `export function extractAttribution(input: { referrer?: string | null; path?: string | null; properties?: Record<string, unknown> }): AttributionData`
- `export function computeHumanScore(signals: { hasPointerOrKey?: boolean; hasScroll?: boolean; maxScroll?: number; dwellMs?: number; pageviews?: number; webdriver?: boolean; isDatacenterAsn?: boolean; hasAcceptLanguage?: boolean; isVerifiedSignal?: boolean }): number` (0–100)

### `lib/notify.ts` ↔ `app/api/event/route.ts` / `app/r/[slug]/route.ts` / `app/api/settings/route.ts`
- `export interface WorkspaceNotificationSettings { ownerUserId: string; telegramChatId: string | null; discordWebhookUrl: string | null; alertMode: "verified" | "conversions" | "all" | "off"; minHumanScore: number; ignoreDatacenterAlerts: boolean; quietHoursStart: number | null; quietHoursEnd: number | null; timezone: string; digestEnabled: boolean; plan: "free" | "pro"; }`
- `export async function dispatchAlert(payload: AlertPayload): Promise<{ sent: boolean; reason?: string }>`
- `export async function sendTestAlert(settings: WorkspaceNotificationSettings): Promise<{ ok: boolean; error?: string }>`

### `lib/env.ts`
- `export function getAppOrigin(req?: Request): string`
- `export function getAllowedOrigins(): string[]`

### `public/t.js` ↔ Portfolio & External Sites
- Preserves `<script src="https://truetraffic.damisile.name.ng/s.js?k=<owner_uuid>" defer></script>`
- Preserves `/ingest` endpoint and `[data-pl-event]` declarative tracking
- Emits `human_verified` event once per session on real user interaction (`pointermove`, `touchstart`, `keydown`, `scroll > 0`) OR `>= 3000ms` of visible tab dwell (`document.visibilityState === "visible"`).
