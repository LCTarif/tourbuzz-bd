import { cn } from "@/lib/utils";

/** Section heading with a hand-drawn vine running to the edge. */
export function VineHeading({
  children,
  kicker,
  className,
  as: Tag = "h2",
}: {
  children: React.ReactNode;
  kicker?: string;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div className={cn("flex items-end gap-3", className)}>
      <div className="shrink-0">
        {kicker ? (
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
            {kicker}
          </p>
        ) : null}
        <Tag className="font-display text-2xl leading-tight text-text">{children}</Tag>
      </div>
      <svg
        viewBox="0 0 200 20"
        preserveAspectRatio="none"
        className="mb-2 h-4 min-w-8 flex-1 text-moss"
        aria-hidden="true"
      >
        <path
          d="M0 12C30 4 50 18 80 10s50-6 70 2 35 2 50-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        {[40, 95, 150].map((x, i) => (
          <path
            key={x}
            d={`M${x} ${i % 2 ? 9 : 13}c4-6 10-7 14-6-2 5-8 8-14 6Z`}
            fill="currentColor"
            opacity="0.8"
          />
        ))}
      </svg>
    </div>
  );
}

/** A dotted trail line with footprints, for separating blocks inside a card. */
export function TrailDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 text-line-strong", className)} aria-hidden="true">
      <span className="h-0 flex-1 border-t-2 border-dotted border-current" />
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <ellipse cx="8" cy="9" rx="3" ry="4.5" />
        <ellipse cx="16" cy="14" rx="3" ry="4.5" />
      </svg>
      <span className="h-0 flex-1 border-t-2 border-dotted border-current" />
    </div>
  );
}
