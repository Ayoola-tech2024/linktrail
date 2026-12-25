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
    default: "TrueTraffic: Know who actually clicked",
    template: "%s | TrueTraffic",
  },
  description:
    "Short links, real visitor timelines, and quiet bot filtering. Know when a real person reads your page, not when a scraper passes through.",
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
    title: "TrueTraffic: Know who actually clicked",
    description:
      "Short links, real visitor timelines, and quiet bot filtering. See where real people come from, how far they read, and ignore the bots.",
    url: "https://truetraffic.damisile.name.ng",
    siteName: "TrueTraffic",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "TrueTraffic: Short links, real visitor timelines, and quiet bot filtering",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TrueTraffic: Know who actually clicked",
    description:
      "Short links stop at the click. TrueTraffic shows you who is real, how long they stayed, and silences the bots.",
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
