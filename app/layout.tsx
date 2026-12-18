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
  title: "LinkTrail — Unified Link Routing & Behavioral Analytics",
  description:
    "Bridge outbound smart links and on-page behavior. Stitch clicks from GitHub, LinkedIn, and email to scroll depth, dwell time, and real-time alerts.",
  openGraph: {
    title: "LinkTrail — See the full story after every click",
    description:
      "A lightweight Dub.co + PostHog hybrid: branded smart links, a ~2 KB embed script, plain-English visitor timelines, and instant Telegram/Discord alerts.",
    url: "https://linktrail.damisile.name.ng",
    siteName: "LinkTrail",
    type: "website",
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
