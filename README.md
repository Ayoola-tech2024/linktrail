<div align="center">
  <img src="public/logo.svg" alt="TrueTraffic Logo" width="72" height="72" />
  <h1>TrueTraffic</h1>
  <p>
    <strong>Real human visitors. Zero bot noise. Full AI crawler visibility.</strong><br />
    Smart link routing, human-verified behavioral analytics, and silent AEO/GEO crawler intelligence.
  </p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16.5.3-0F172A?style=flat-square" alt="Next.js 16.5.3" />
    <img src="https://img.shields.io/badge/TypeScript-5-0F172A?style=flat-square" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Neon-PostgreSQL-0D9488?style=flat-square" alt="Neon PostgreSQL" />
    <img src="https://img.shields.io/badge/Embed-~3.4_KB_gzipped-14B8A6?style=flat-square" alt="~3.4 KB gzipped Embed Script" />
    <img src="https://img.shields.io/badge/MCP-Remote_Server-0F172A?style=flat-square" alt="Remote MCP Server" />
  </p>
</div>

---

## Why TrueTraffic?

Standard link shorteners stop counting at the click. Heavy analytics suites are complex to wire up and still buzz your phone when AI crawlers like `Meta-ExternalAgent`, `GPTBot`, or `ClaudeBot` sweep your site from datacenter campuses.

**TrueTraffic separates real human buyers, founders, and readers from automated crawlers:**

- **Human-Signal Verification (`human_verified`)**: Fires notifications only after real engagement (`scroll`, `pointermove`, `touchstart`, `keydown`, or ≥3s visible tab dwell), with atomic per-session deduplication.
- **Multi-Layer Bot & AI Crawler Classifier**: Detects `Meta-ExternalAgent`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Bytespider`, generic `/bot|crawl|spider/`, headless browsers, empty User-Agents, and datacenter ASNs (`x-vercel-ip-as-number`).
- **Silent AEO/GEO Intelligence (`crawler_events`)**: Logs every AI crawler sweep in a dedicated `public.crawler_events` table without buzzing your phone, so you can see which pages AI assistants are reading.
- **Rich Per-Workspace Alerts**: Sends HTML Telegram and Discord embed alerts with **Referrer**, **UTM params**, **Human Score (0–100)**, **city/country**, and **scroll/dwell engagement**, scoped per workspace with optional quiet hours.
- **Remote MCP Server (`/api/mcp`)**: Connect Cursor, Claude Desktop, or Windsurf using SHA-256 hashed personal API keys to manage links and query human and AI crawler analytics.

---

## How It Works

```text
External Surface (LinkedIn / X / GitHub / Email / Store Bio)
        │
        ▼  GET /r/[slug]
Smart Redirect Engine
  • Captures edge geo (city/region/country), ASN, User-Agent, referrer & UTM params
  • Classifies preview bots & AI crawlers → silently logs to public.crawler_events
  • Issues ephemeral session_id & logs human link_click
        │
        ▼  HTTP 307 → destination_url?__pl=<session_id>
Target Site (<script src="https://truetraffic.damisile.name.ng/s.js" defer></script>)
  • Stores session_id & first-touch attribution in sessionStorage
  • Cleans ?__pl from the address bar via history.replaceState
  • Emits human_verified once on scroll/pointer/touch/key OR ≥3s visible dwell
  • Tracks SPA pageviews, scroll depth (25/50/75/100%), dwell time & data-pl-event clicks
        │
        ▼  navigator.sendBeacon → POST /api/event (/ingest, /api/pulse)
Neon Serverless PostgreSQL + Per-Workspace Alerts (Telegram / Discord)
  • Human sessions & events → public.sessions + public.events
  • Bots & AI crawlers      → public.crawler_events (muted, AEO tab)
  • Dashboard (/dashboard)  → Tabbed Overview, Smart Links, Visitors, AI Crawlers, Setup & Alerts
```

---

## Tech Stack

- **Framework:** [Next.js 16.5.3](https://nextjs.org/) (App Router, Turbopack, `cacheComponents`, `partialPrefetching`)
- **UI & Styling:** React 19, [Tailwind CSS v4](https://tailwindcss.com/)
- **Database:** [Neon](https://neon.tech/) Serverless PostgreSQL (`@neondatabase/serverless`)
- **Authentication:** Neon Managed Better Auth (`@neon/auth`, Google OAuth + email/password) + HMAC-signed `/admin` fallback
- **Validation:** [Zod](https://zod.dev/) v4
- **Notifications:** Telegram Bot API & Discord Webhooks (per-workspace routing)
- **AI / Agent Integration:** Remote Streamable HTTP MCP Server (`/api/mcp`)
- **Testing:** Node.js built-in test runner (`npm test`)

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/Ayoola-tech2024/trueTraffic.git
cd linktrail
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string (`?sslmode=require`) |
| `NEON_AUTH_BASE_URL` | Yes | Neon Managed Better Auth base URL |
| `NEON_AUTH_JWKS_URL` | Yes | Neon Managed Better Auth JWKS endpoint URL |
| `NEON_AUTH_COOKIE_SECRET` | Yes | Secret used to sign auth cookies (`openssl rand -base64 32`) |
| `ADMIN_PASSWORD` | Yes | Password protecting the super-admin `/admin` console |
| `ALLOWED_ORIGINS` | No | Comma-separated origins allowed to post to `/ingest` & `/api/event` |
| `TELEGRAM_BOT_TOKEN` | No | Default Telegram bot token for instant alerts |
| `TELEGRAM_CHAT_ID` | No | Default Telegram chat/channel ID (workspace overrides supported in UI) |
| `DISCORD_WEBHOOK_URL` | No | Default Discord webhook URL (workspace overrides supported in UI) |

> Never commit `.env.local` or paste real secrets into issues or docs.

### 3. Apply Database Schema Migrations

Run the idempotent migration runner against your Neon database:

```bash
node scripts/migrate-db.mjs
```

This creates/updates `users`, `workspaces`, `workspace_settings`, `links`, `sessions`, `events`, `crawler_events`, and `api_keys` safely without dropping existing data.

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the landing page, or sign up at `/signup` to access `/dashboard`.

### 5. Verify Code Quality & Tests

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

---

## Remote MCP Server (`/api/mcp`)

Generate a personal API key inside `/dashboard` → **Setup & API**, then add TrueTraffic to Cursor, Claude Desktop, or Windsurf:

```json
{
  "mcpServers": {
    "truetraffic": {
      "url": "https://truetraffic.damisile.name.ng/api/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_API_KEY>"
      }
    }
  }
}
```

---

## Framework Embed Snippets

### Static HTML / Shopify / WordPress / Carrd

```html
<script src="https://truetraffic.damisile.name.ng/s.js?k=<YOUR_WORKSPACE_KEY>" defer></script>
```

### Declarative Action Tracking (Zero JS)

```html
<button data-pl-event="add_to_cart">Add to Cart</button>
<a href="/resume.pdf" data-pl-event="download_cv">Download CV</a>
```

### Next.js (App Router + First-Party Proxy)

```ts
// next.config.ts
import { withTrueTrafficRewrites } from "@truetraffic/sdk/next";

export default {
  async rewrites() {
    return [...withTrueTrafficRewrites("https://truetraffic.damisile.name.ng")];
  },
};
```

```tsx
// app/layout.tsx
<head>
  <script src="/s.js" defer />
</head>
```

### React / Vite / Vue / Svelte

```ts
import { track } from "@truetraffic/sdk";
track("checkout_start", { plan: "pro" });
```

---

## Project Structure

```text
linktrail/
├── app/
│   ├── api/              # event, links, keys, mcp, health, crawlers, settings, events/export, auth, admin
│   ├── r/[slug]/         # Smart Redirect Engine (HTTP 307 + ?__pl=<session_id>)
│   ├── dashboard/        # Multi-tenant tabbed SaaS dashboard
│   ├── admin/            # Super-admin console (role === "admin" enforced)
│   ├── login/ & signup/  # Neon Managed Better Auth pages
│   ├── privacy/ & terms/ # Legal pages
│   └── page.tsx          # Commercial SaaS landing page & USD/NGN pricing
├── components/
│   ├── dashboard/        # Modular tabs (Overview, Smart Links, Visitors, AI Crawlers, Setup, Alerts)
│   ├── SessionPreview.tsx# Interactive timeline + AI Crawler (Muted) preview
│   ├── McpPanel.tsx      # Personal API key management & MCP setup snippet
│   └── Logo.tsx          # TrueTraffic SVG mark & wordmark
├── db/
│   └── schema.sql        # Idempotent PostgreSQL schema
├── lib/
│   ├── bot.ts            # Multi-layer bot, AI crawler & datacenter ASN classifier
│   ├── attribution.ts    # Referrer, UTM, AI referral & Human Score (0–100) engine
│   ├── notify.ts         # Per-workspace Telegram & Discord alert dispatcher
│   ├── timeline.ts       # Plain-English session timeline builder
│   ├── auth.ts           # Neon Auth + HMAC super-admin session helpers
│   ├── api-keys.ts       # SHA-256 hashed API key authentication
│   ├── db.ts             # Neon serverless SQL client
│   └── env.ts            # Zod-validated server env & origin helpers
├── public/
│   └── t.js              # ~3.4 KB gzipped (12.2 KB raw) embed script (served via /s.js rewrite)
├── scripts/
│   └── migrate-db.mjs    # Idempotent Neon migration runner
├── tests/                # Automated unit test suite (npm test)
├── packages/sdk/         # @truetraffic/sdk helper package
├── .env.example          # Environment variable contract
└── package.json
```

---

## 1-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAyoola-tech2024%2Flinktrail&env=DATABASE_URL,NEON_AUTH_BASE_URL,NEON_AUTH_JWKS_URL,NEON_AUTH_COOKIE_SECRET,ADMIN_PASSWORD&project-name=linktrail&repository-name=linktrail)
