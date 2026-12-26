import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bricolageDisplay = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://truetraffic.damisile.name.ng"),
  title: {
    default: "TrueTraffic: See who clicked, and what they did next",
    template: "%s | TrueTraffic",
  },
  description:
    "Link shorteners stop at the click and bots pad your numbers. TrueTraffic filters out fake traffic, shows what real visitors read and click, and pings your phone only when it matters.",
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
    title: "TrueTraffic: See who clicked, and what they did next",
    description:
      "Link shorteners stop at the click and bots pad your numbers. See real visitors, how far they read, what they clicked, and keep bots quiet.",
    url: "https://truetraffic.damisile.name.ng",
    siteName: "TrueTraffic",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png?v=2",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "TrueTraffic: See who clicked, and what they did next",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TrueTraffic: See who clicked, and what they did next",
    description:
      "Link shorteners stop at the click. TrueTraffic filters out bots, shows what real visitors did on your page, and alerts you only when it matters.",
    images: ["/og-image.png?v=2"],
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
      className={`${instrumentSans.variable} ${bricolageDisplay.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script src="/s.js" defer />
      </head>
      <body className="min-h-full flex flex-col bg-[#FAF9F7] text-[#111827] selection:bg-teal-100 selection:text-teal-950 dark:bg-[#0B0D10] dark:text-[#F3F4F6] dark:selection:bg-teal-900/60 dark:selection:text-teal-100">
        {children}
      </body>
    </html>
  );
}
