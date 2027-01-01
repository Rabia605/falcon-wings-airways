interface FalconMarkProps {
  className?: string;
}

/**
 * Stylized gold falcon wing emblem rendered as crisp inline SVG.
 */
export function FalconMark({ className = 'w-8 h-8' }: FalconMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#0A1F44" stroke="rgba(201,162,75,0.45)" strokeWidth="1.5" />
      <path
        d="M11 41.5C21.5 39.8 33.8 31.8 50.5 16C46.2 27.6 38.2 36.8 26.8 42.4L46.5 35.8C39.2 43.2 27.8 48.2 13.5 49.5C17.2 46.8 19.8 44.2 21.4 41.5H11Z"
        fill="#C9A24B"
      />
      <path
        d="M27.5 36.2C33.5 32.5 39.5 27.4 45.2 21.2C39.2 29.8 32.8 35.5 24.8 39.1L27.5 36.2Z"
        fill="#E6CF9B"
      />
    </svg>
  );
}

interface FalconLogoProps {
  tone?: 'light' | 'dark';
  compact?: boolean;
}

/**
 * Brand wordmark lockup kept to a single line for header contract compliance.
 */
export function FalconLogo({ tone = 'light', compact = false }: FalconLogoProps) {
  const textColor = tone === 'light' ? 'text-white' : 'text-[#0A1F44]';
  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <FalconMark className={compact ? 'w-8 h-8 shrink-0' : 'w-9 h-9 shrink-0'} />
      <span
        className={`font-[var(--font-display)] text-[15px] sm:text-base font-semibold tracking-[0.22em] uppercase leading-none ${textColor}`}
      >
        FALCON WINGS
      </span>
    </span>
  );
}
