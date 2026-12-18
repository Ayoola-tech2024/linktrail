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
  title: "LinkTrail — Unified Link Routing & Behavioral Analytics",
  description:
    "Bridge outbound smart links and on-page behavior. Stitch clicks from GitHub, LinkedIn, and email to scroll depth, dwell time, and real-time alerts.",
  openGraph: {
    title: "LinkTrail — See the full story after every click",
    description:
      "A lightweight Dub.co + PostHog hybrid: branded smart links, a ~2 KB embed script, plain-English visitor timelines, and instant Telegram/Discord alerts.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAFAF9] text-slate-900 selection:bg-teal-100 selection:text-teal-900">
        {children}
      </body>
    </html>
  );
}
