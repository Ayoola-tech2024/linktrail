# `@truetraffic/sdk`

Lightweight TypeScript client & first-party Next.js proxy helper for [TrueTraffic](https://truetraffic.damisile.name.ng).

## Install

```bash
npm install @truetraffic/sdk
```

## Usage

### Track Events (SSR-Safe)

```ts
import { track } from "@truetraffic/sdk";

track("checkout_start", { plan: "pro", currency: "USD" });
```

### First-Party Next.js Proxy (Ad-Blocker Resilient)

In `next.config.ts`:

```ts
import { withTrueTrafficRewrites } from "@truetraffic/sdk/next";

export default {
  async rewrites() {
    return [...withTrueTrafficRewrites("https://truetraffic.damisile.name.ng")];
  },
};
```

Then embed `<script src="/s.js" defer />` in your root layout.
