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
  metadataBase: new URL("https://linktrail.damisile.name.ng"),
  title: {
    default: "LinkTrail — Smart Links & Plain-English Visitor Timelines",
    template: "%s | LinkTrail",
  },
  description:
    "Know what happens after someone clicks your link. LinkTrail combines branded smart links with a <2 KB privacy-safe script to track scroll depth, dwell time, and key actions in one plain-English timeline.",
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
  publisher: "LinkTrail",
  category: "Analytics & Link Management",
  alternates: {
    canonical: "https://linktrail.damisile.name.ng",
  },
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
    title: "LinkTrail — Know what happens after someone clicks your link",
    description:
      "Branded smart links + a <2 KB privacy-safe embed script. Track scroll depth, dwell time, and key actions in one plain-English timeline.",
    url: "https://linktrail.damisile.name.ng",
    siteName: "LinkTrail",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/bot-banner.png",
        width: 640,
        height: 360,
        alt: "LinkTrail — Smart Links & Live Alerts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LinkTrail — Smart Links & Plain-English Visitor Timelines",
    description:
      "Most link shorteners stop at the click. LinkTrail shows you how far visitors scroll, how long they stay, and pings you when they take action.",
    images: ["/bot-banner.png"],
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
