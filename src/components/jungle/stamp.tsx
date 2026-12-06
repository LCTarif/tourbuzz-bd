import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

type StampProps = {
  /** Big word in the middle, e.g. "CONFIRMED", "PAID", "SAFE". */
  label: string;
  /** Small text around the ring (round) or under the label (rect). */
  ring?: string;
  shape?: "round" | "rect";
  tone?: "ink" | "good" | "danger";
  /** Degrees; stamps are never perfectly straight. */
  rotate?: number;
  /** Press-in animation on mount. */
  animate?: boolean;
  delay?: number;
  className?: string;
};

const toneClass = { ink: "text-stamp", good: "text-stamp-good", danger: "text-danger" } as const;

/** Rubber stamp with uneven ink. Used for confirmed, paid, safe, visited, etc. */
export function Stamp({
  label,
  ring = "TOURBUZZ BD · EXPEDITION ·",
  shape = "round",
  tone = "ink",
  rotate = -8,
  animate = false,
  delay = 0,
  className,
}: StampProps) {
  const uid = useId().replace(/:/g, "");
  const style = {
    "--stamp-rot": `${rotate}deg`,
    "--stamp-delay": `${delay}s`,
    transform: animate ? undefined : `rotate(${rotate}deg)`,
  } as CSSProperties;

  return (
    <svg
      viewBox={shape === "round" ? "0 0 120 120" : "0 0 160 70"}
      className={cn(
        toneClass[tone],
        shape === "round" ? "h-24 w-24" : "h-14 w-32",
        animate && "stamp-in",
        className,
      )}
      style={style}
      role="img"
      aria-label={`Stamp: ${label}`}
    >
      <defs>
        <filter id={`ink-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" result="t" />
          <feColorMatrix in="t" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.1 1.3" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
        <path id={`ring-${uid}`} d="M60 60 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0" />
      </defs>
      <g filter={`url(#ink-${uid})`} fill="none" stroke="currentColor">
        {shape === "round" ? (
          <>
            <circle cx="60" cy="60" r="54" strokeWidth="4" />
            <circle cx="60" cy="60" r="31" strokeWidth="2" />
            <text
              fill="currentColor"
              stroke="none"
              fontSize="11"
              letterSpacing="2.5"
              fontWeight="600"
            >
              <textPath href={`#ring-${uid}`}>{ring}</textPath>
            </text>
            <text
              x="60"
              y="65"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              fontSize={label.length > 6 ? 10 : 14}
              fontWeight="800"
              letterSpacing="1"
            >
              {label}
            </text>
          </>
        ) : (
          <>
            <rect x="4" y="4" width="152" height="62" rx="4" strokeWidth="4" />
            <rect x="11" y="11" width="138" height="48" rx="2" strokeWidth="1.5" />
            <text
              x="80"
              y="40"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              fontSize="22"
              fontWeight="800"
              letterSpacing="3"
            >
              {label}
            </text>
            <text
              x="80"
              y="54"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              fontSize="8"
              fontWeight="600"
              letterSpacing="2"
            >
              {ring}
            </text>
          </>
        )}
      </g>
    </svg>
  );
}
