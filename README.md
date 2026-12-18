# LinkTrail

Unified link routing, session stitching, and client-side behavioral analytics for creators, professionals, and engineering teams.

## Why LinkTrail?

Standard link shorteners (like Bitly) stop counting at the click, while full analytics suites (like PostHog or GA4) are heavy to configure and hard to tie directly back to an outbound link. **LinkTrail** bridges that gap as a lightweight Dub.co + PostHog hybrid:

- **Smart Links (`/r/[slug]`):** Branded vanity redirects (`307`) that capture source, edge geolocation, and User-Agent, then stitch sessions via `?__pl=<session_id>`.
- **Tiny Embed Script (`public/t.js`):** ~2–3 KB zero-dependency script tracking SPA pageviews, scroll depth (`25%`, `50%`, `75%`, `100%`), dwell time, and declarative interactions (`data-pl-event`).
- **Session Stitching & Real-Time Alerts:** Plain-English visitor timelines and instant Telegram/Discord notifications for high-intent events while filtering out preview crawlers.

## Tech Stack

- **Framework:** Next.js (App Router, TypeScript, Tailwind CSS)
- **Database:** Supabase (PostgreSQL + Row Level Security)
- **Validation:** Zod
- **Alerts:** Telegram Bot API & Discord Webhooks

## 10-Phase Build Plan

- [x] **Phase 1:** Repo Setup & Environment Configuration
- [ ] **Phase 2:** Database Schema & Indexes
- [ ] **Phase 3:** Smart Redirect Engine (`app/r/[slug]/route.ts`)
- [ ] **Phase 4:** Bot Filtering & Real-Time Alerts
- [ ] **Phase 5:** Event Ingestion API (`app/api/event/route.ts`)
- [ ] **Phase 6:** Lightweight Embed Script (`public/t.js`) & Session Stitching
- [ ] **Phase 7:** Auth & Security Hardening
- [ ] **Phase 8:** Minimalist, Easy-to-Use Dashboard (`/admin`)
- [ ] **Phase 9:** Custom Domain & Live Integration
- [ ] **Phase 10:** Public Launch, Multi-User Expansion & Open-Source Packaging

## Getting Started (Phase 1)

1. Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
2. Install dependencies and run the development server:
   ```bash
   npm install
   npm run dev
   ```
3. Run typecheck, lint, and production build checks:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
