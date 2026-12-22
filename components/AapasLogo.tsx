interface AapasLogoProps {
  size?: "sm" | "md";
}

export function AapasLogo({ size = "md" }: AapasLogoProps) {
  const iconSize = size === "sm" ? 24 : 28;
  const textClass =
    size === "sm"
      ? "text-lg font-bold tracking-tight text-navy"
      : "text-xl font-bold tracking-tight text-navy";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Interlocking loops symbolizing peer-to-peer sharing */}
        <circle
          cx="12.5"
          cy="16"
          r="7.5"
          stroke="currentColor"
          strokeWidth="2.6"
          className="text-navy"
        />
        <circle
          cx="19.5"
          cy="16"
          r="7.5"
          stroke="currentColor"
          strokeWidth="2.6"
          className="text-gold"
        />
        {/* Upper crossing arc to create a true interlocking feel */}
        <path
          d="M17.2 10.2A7.5 7.5 0 0 1 20 16"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          className="text-navy"
        />
      </svg>
      <span className={textClass} style={{ fontFamily: "var(--font-heading)" }}>
        AAPAS
      </span>
    </span>
  );
}
