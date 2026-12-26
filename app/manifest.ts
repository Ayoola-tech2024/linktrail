import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TrueTraffic",
    short_name: "TrueTraffic",
    description:
      "See who clicked, and what they did next. Smart links, real visitor timelines, and silent AI crawler tracking.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0d10",
    theme_color: "#0f172a",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
