<div align="center">
  <img src="public/logo.svg" alt="LinkTrail Logo" width="72" height="72" />
  <h1>LinkTrail</h1>
  <p>
    <strong>Unified link routing, session stitching, and client-side behavioral analytics.</strong><br />
    A lightweight Dub.co + PostHog hybrid built for creators, job seekers, freelancers, and engineering teams.
  </p>
  <p>
    <img src="https://img.shields.io/badge/Next.js-16-0F172A?style=flat-square" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/TypeScript-5-0F172A?style=flat-square" alt="TypeScript 5" />
    <img src="https://img.shields.io/badge/Supabase-PostgreSQL-0D9488?style=flat-square" alt="Supabase PostgreSQL" />
    <img src="https://img.shields.io/badge/Embed-~2_KB-14B8A6?style=flat-square" alt="~2 KB Embed Script" />
  </p>
</div>

---

## Why LinkTrail?

Standard link shorteners (like Bitly) stop counting at the click, leaving you blind to whether a visitor actually read your page or left immediately. Full analytics suites (like PostHog or GA4) are heavy to configure and hard to tie directly back to a specific outbound link without manual UTM parameters and complex dashboards.

**LinkTrail bridges the gap** with one smart link + one ~2 KB script, turning every click into a plain-English visitor timeline:

```text
14:02  Clicked LinkedIn Link (/li) from London, UK
14:03  Landed on /portfolio (session stitched, URL cleaned)
14:04  Scrolled 75% down page · Active dwell 2m 14s
14:05  Triggered download_cv → Telegram alert sent
```

---

## How It Works

```text
External Surface (GitHub / LinkedIn / Email / CV)
        │
        ▼  GET /r/[slug]
Smart Redirect Engine
  • Captures edge geo (country/city) & User-Agent
  • Filters preview bots (Twitterbot, LinkedInBot, Slackbot, WhatsApp, etc.)
  • Generates ephemeral session_id & logs `link_click`
        │
        ▼  HTTP 307 → destination_url?__pl=<session_id>
Target Site (with <script src="/t.js" defer>)
  • Stores session_id in sessionStorage & strips ?__pl from URL
  • Tracks SPA pageviews, scroll depth (25/50/75/100%), dwell time, & `data-pl-event` clicks
        │
        ▼  navigator.sendBeacon → POST /api/event (204 No Content)
Supabase PostgreSQL + Real-Time Alerts (Telegram / Discord) + /admin Timeline
```

---

## Platform Reality Check

| Surface / Channel | Platform Constraint | LinkTrail Strategy |
| :--- | :--- | :--- |
| **Websites You Control** | Full JavaScript execution | ~2–3 KB `t.js` embed captures pageviews, scroll depth, dwell time, and clicks. |
| **Emails & Signatures** | Scripts blocked; 1x1 pixels cached by Apple MPP & Gmail | Replace unreliable open pixels with deterministic Smart Links. |
| **GitHub Profiles** | Markdown sanitized; images proxied via `camo.githubusercontent.com` | Place branded Smart Links in profile `README.md`, bio, and project tables. |
| **LinkedIn Profiles** | Closed sandbox; zero third-party embeds | Use Smart Links in Featured links, bio CTAs, posts, and DMs. |

---

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, TypeScript, Tailwind CSS)
- **Database:** [Neon](https://neon.tech/) (Serverless PostgreSQL)
- **Validation:** [Zod](https://zod.dev/)
- **Notifications:** Telegram Bot API & Discord Webhooks
- **Deployment:** Vercel Edge / Serverless

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/Ayoola-tech2024/linktrail.git
cd linktrail
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | Your Neon PostgreSQL connection string (`?sslmode=require`) |
| `ADMIN_PASSWORD` | Yes | Password protecting the `/admin` dashboard and link mutations |
| `ALLOWED_ORIGINS` | Yes | Comma-separated origins permitted to post to `/ingest` & `/api/event` |
| `TELEGRAM_BOT_TOKEN` | No | Telegram bot token for instant high-intent alerts |
| `TELEGRAM_CHAT_ID` | No | Target Telegram chat/channel ID |
| `DISCORD_WEBHOOK_URL` | No | Optional Discord webhook URL for notifications |

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the LinkTrail landing page.

### 4. Verify Code Quality

```bash
npm run typecheck
npm run lint
npm run build
```

---

## Project Structure

```text
linktrail/
├── app/
│   ├── icon.svg          # Brand favicon
│   ├── globals.css       # Design tokens & global styles
│   ├── layout.tsx        # Root layout & typography
│   └── page.tsx          # Public landing page
├── components/
│   ├── Logo.tsx          # LinkTrail SVG mark & wordmark
│   └── SessionPreview.tsx# Interactive stitched-timeline preview
├── lib/
│   ├── env.ts            # Zod-validated server env contract
│   ├── supabase.ts       # Server-only Supabase Service Role client
│   └── types.ts          # Global TypeScript interfaces & Zod schemas
├── public/
│   └── logo.svg          # Vector logomark
├── .env.example          # Environment variable contract
└── package.json
```

---

## 1-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAyoola-tech2024%2Flinktrail&env=DATABASE_URL,ADMIN_PASSWORD&project-name=linktrail&repository-name=linktrail)

---

## Framework Embed Snippets

### Static HTML / Shopify / Webflow / Carrd
```html
<script src="https://linktrail.damisile.name.ng/s.js" defer></script>
```

### Next.js (App Router + First-Party Proxy)
```ts
// next.config.ts
import { withLinkTrailRewrites } from "@linktrail/sdk/next";

export default {
  async rewrites() {
    return [...withLinkTrailRewrites("https://linktrail.damisile.name.ng")];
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
```html
<!-- index.html / app.html -->
<script src="https://linktrail.damisile.name.ng/s.js" defer></script>
```
```ts
import { track } from "@linktrail/sdk";
track("checkout_start", { plan: "pro" });
```

---

## 10-Phase Build Roadmap

- [x] **Phase 1:** Repo Setup & Environment Configuration
- [x] **Phase 2:** Database Schema & Indexes (`links`, `events`, Neon PostgreSQL)
- [x] **Phase 3:** Smart Redirect Engine (`app/r/[slug]/route.ts`)
- [x] **Phase 4:** Bot Filtering & Real-Time Alerts (`lib/bot.ts`, `lib/notify.ts`)
- [x] **Phase 5:** Event Ingestion API (`app/api/event/route.ts` + `/ingest`)
- [x] **Phase 6:** Lightweight Embed Script (`public/t.js` + `/s.js`) & Session Stitching
- [x] **Phase 7:** Auth & Security Hardening
- [x] **Phase 8:** Minimalist Dashboard (`/admin`)
- [x] **Phase 9:** Custom Domain & Live Integration (`linktrail.damisile.name.ng`)
- [x] **Phase 10:** Public Launch, Multi-User Schema & `@linktrail/sdk` Packaging
