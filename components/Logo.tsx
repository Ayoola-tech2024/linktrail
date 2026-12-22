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
          d="M64 19L98 32V61C98 83.5 82.9 101.4 64 109C45.1 101.4 30 83.5 30 61V32L64 19Z"
          fill="#14B8A6"
          fillOpacity="0.14"
          stroke="#2DD4BF"
          strokeWidth="6.5"
          strokeLinejoin="round"
        />
        <path
          d="M46 65L58.5 77.5L83.5 50"
          stroke="#FFFFFF"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="83.5" cy="50" r="6" fill="#2DD4BF" />
      </svg>
      {showWordmark && (
        <span className="text-[1.0625rem] font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          TrueTraffic
        </span>
      )}
    </span>
  );
}
