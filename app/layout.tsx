import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://truetraffic.damisile.name.ng"),
  title: {
    default: "TrueTraffic: Smart Links & Plain-English Visitor Timelines",
    template: "%s | TrueTraffic",
  },
  description:
    "Know what happens after someone clicks your link. TrueTraffic combines branded smart links with a ~3.4 KB gzipped privacy-safe script to track scroll depth, dwell time, and key actions in one plain-English timeline.",
  keywords: [
    "smart link tracker",
    "link analytics",
    "lightweight web analytics",
    "session stitching",
    "Bitly alternative",
    "PostHog alternative",
    "Shopify link tracking",
    "affiliate link tracker",
    "Telegram click alerts",
  ],
  authors: [{ name: "Damisile Ayoola" }],
  creator: "Damisile Ayoola",
  publisher: "TrueTraffic",
  category: "Analytics & Link Management",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "TrueTraffic: Know what happens after someone clicks your link",
    description:
      "Branded smart links + a ~3.4 KB gzipped privacy-safe embed script. Track scroll depth, dwell time, and key actions in one plain-English timeline.",
    url: "https://truetraffic.damisile.name.ng",
    siteName: "TrueTraffic",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "TrueTraffic: Smart Links, Human Attribution, and AI Crawler Tracking",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TrueTraffic: Smart Links & Plain-English Visitor Timelines",
    description:
      "Most link shorteners stop at the click. TrueTraffic shows you how far visitors scroll, how long they stay, and pings you when they take action.",
    images: ["/og-image.png"],
  },
  verification: {
    google: "Iuh6HsXwskTeKqW3dD6VRjeTmsb9Wxc2k3q_4kolimQ",
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('linktrail-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script src="/s.js" defer />
      </head>
      <body className="min-h-full flex flex-col bg-[#FAFAF9] text-slate-900 selection:bg-teal-100 selection:text-teal-900 dark:bg-[#090D16] dark:text-slate-50 dark:selection:bg-teal-900/60 dark:selection:text-teal-100">
        {children}
      </body>
    </html>
  );
}
