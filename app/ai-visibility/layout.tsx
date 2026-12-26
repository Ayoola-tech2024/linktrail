import type { Metadata } from "next";

const APP_URL = "https://truetraffic.damisile.name.ng";
const PAGE_URL = `${APP_URL}/ai-visibility`;

export const metadata: Metadata = {
  title: "Free AI Visibility & AEO/GEO Checker",
  description:
    "Check any domain's readiness for AI search engines (ChatGPT, Claude, Perplexity, Meta). Instant 0-100 score across robots.txt, sitemap, llms.txt, JSON-LD, and Open Graph.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "Free AI Visibility & AEO/GEO Checker | TrueTraffic",
    description:
      "Paste any website to get an instant 0-100 AI search readiness score across robots.txt, sitemap.xml, llms.txt, structured data, and Open Graph tags.",
    url: PAGE_URL,
    siteName: "TrueTraffic",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png?v=2",
        width: 1200,
        height: 630,
        alt: "TrueTraffic: See who clicked, and what they did next",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI Visibility & AEO/GEO Checker | TrueTraffic",
    description:
      "Check how ready your site is for AI search engines in seconds. Instant 0-100 score from TrueTraffic.",
    images: ["/og-image.png?v=2"],
  },
};

export default function AiVisibilityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
