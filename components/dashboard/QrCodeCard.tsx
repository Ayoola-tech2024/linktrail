"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeCardProps {
  url: string;
  slug: string;
}

export function QrCodeCard({ url, slug }: QrCodeCardProps) {
  const [pngDataUrl, setPngDataUrl] = useState<string | null>(null);
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      QRCode.toDataURL(url, {
        width: 512,
        margin: 2,
        color: { dark: "#0F172A", light: "#FFFFFF" },
      }),
      QRCode.toString(url, {
        type: "svg",
        margin: 2,
        color: { dark: "#0F172A", light: "#FFFFFF" },
      }),
    ])
      .then(([png, svg]) => {
        if (!cancelled) {
          setPngDataUrl(png);
          setSvgMarkup(svg);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPngDataUrl(null);
          setSvgMarkup(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = `truetraffic-${slug}.svg`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-900/10 bg-slate-50/70 p-4 sm:flex-row dark:border-slate-800 dark:bg-slate-950/70">
      <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-1.5">
        {pngDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={pngDataUrl}
            alt={`QR code for /r/${slug}`}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-[11px] text-slate-400">Generating...</span>
        )}
      </div>
      <div className="min-w-0 flex-1 text-center sm:text-left">
        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
          QR Code for Flyers &amp; Packaging
        </p>
        <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
          Generated privately in your browser with zero external requests.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
          {pngDataUrl && (
            <a
              href={pngDataUrl}
              download={`truetraffic-${slug}.png`}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              Download PNG
            </a>
          )}
          <button
            type="button"
            disabled={!svgMarkup}
            onClick={handleDownloadSvg}
            className="rounded-lg border border-slate-900/12 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Download SVG
          </button>
        </div>
      </div>
    </div>
  );
}
