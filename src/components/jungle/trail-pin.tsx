import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const COLORS = {
  forest: "var(--forest-900)",
  river: "var(--river-600)",
  clay: "var(--clay-600)",
  sunrise: "var(--sunrise-500)",
  moss: "var(--moss-600)",
} as const;

/**
 * Badge as an enamel trail pin: shield shape, metal rim, glossy enamel, icon in the middle.
 * Locked pins are shown as an empty outline.
 */
export function TrailPin({
  name,
  icon,
  color = "forest",
  earned = true,
  className,
}: {
  name: string;
  icon: ReactNode;
  color?: keyof typeof COLORS;
  earned?: boolean;
  className?: string;
}) {
  return (
    <figure className={cn("flex w-24 flex-col items-center gap-1.5 text-center", className)}>
      <div className="relative h-20 w-[68px]">
        <svg viewBox="0 0 68 80" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path
            d="M34 2 64 12v28c0 20-14 32-30 38C18 72 4 60 4 40V12Z"
            fill={earned ? COLORS[color] : "none"}
            stroke={earned ? "var(--tea-400)" : "var(--line-strong)"}
            strokeWidth="4"
            strokeDasharray={earned ? undefined : "5 4"}
          />
          {earned ? (
            <path d="M14 16 34 9l20 7v8C42 20 26 20 14 26Z" fill="#fff" opacity="0.16" />
          ) : null}
        </svg>
        <span
          className={cn(
            "absolute inset-0 flex items-center justify-center pb-2 [&_svg]:h-7 [&_svg]:w-7",
            earned ? "text-[var(--paper-50)]" : "text-muted",
          )}
        >
          {icon}
        </span>
      </div>
      <figcaption
        className={cn("text-xs font-semibold leading-tight", earned ? "text-text" : "text-muted")}
      >
        {name}
        {!earned ? <span className="sr-only"> (not earned yet)</span> : null}
      </figcaption>
    </figure>
  );
}
