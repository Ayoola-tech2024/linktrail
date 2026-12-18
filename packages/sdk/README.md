# `@linktrail/sdk`

Lightweight TypeScript client & first-party Next.js proxy helper for [LinkTrail](https://linktrail.damisile.name.ng).

## Install

```bash
npm install @linktrail/sdk
```

## Usage

### Track Events (SSR-Safe)

```ts
import { track } from "@linktrail/sdk";

track("checkout_start", { plan: "pro", currency: "USD" });
```

### First-Party Next.js Proxy (Ad-Blocker Resilient)

In `next.config.ts`:

```ts
import { withLinkTrailRewrites } from "@linktrail/sdk/next";

export default {
  async rewrites() {
    return [...withLinkTrailRewrites("https://linktrail.damisile.name.ng")];
  },
};
```

Then embed `<script src="/s.js" defer />` in your root layout.
