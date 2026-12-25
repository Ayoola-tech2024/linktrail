interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function TrueTrafficLogo({
  size = 32,
  showWordmark = true,
  className = "",
}: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 128 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 rounded-[22%] dark:ring-1 dark:ring-white/15"
      >
        <rect width="128" height="128" rx="28" fill="#0F172A" />
        {/* Ascending growth bars */}
        <rect x="26" y="74" width="16" height="28" rx="5" fill="#64748B" />
        <rect x="50" y="54" width="16" height="48" rx="5" fill="#94A3B8" />
        <rect x="74" y="34" width="16" height="68" rx="5" fill="#14B8A6" />
        {/* Aligned upward growth line */}
        <path
          d="M34 60L58 40L82 20"
          stroke="#2DD4BF"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Dot & glow centered directly above the last bar */}
        <circle
          cx="82"
          cy="20"
          r="12"
          stroke="#2DD4BF"
          strokeOpacity="0.35"
          strokeWidth="3.5"
        />
        <circle cx="82" cy="20" r="6.5" fill="#2DD4BF" />
      </svg>
      {showWordmark && (
        <span className="font-display text-[1.125rem] font-semibold tracking-[-0.02em] text-[#111827] dark:text-white">
          TrueTraffic
        </span>
      )}
    </span>
  );
}
