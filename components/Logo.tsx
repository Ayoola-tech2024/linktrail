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
        <path
          d="M34 88L54 46C55.8 42.2 61.1 42 63.2 45.7L73.5 63.5C75.6 67.2 80.9 67 82.7 63.2L94 40"
          stroke="#FFFFFF"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="34" cy="88" r="9" fill="#94A3B8" />
        <circle cx="94" cy="40" r="10" fill="#14B8A6" />
        <circle
          cx="94"
          cy="40"
          r="16"
          stroke="#14B8A6"
          strokeOpacity="0.35"
          strokeWidth="4"
        />
      </svg>
      {showWordmark && (
        <span className="text-[1.0625rem] font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          TrueTraffic
        </span>
      )}
    </span>
  );
}
