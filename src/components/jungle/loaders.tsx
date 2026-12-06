import { cn } from "@/lib/utils";

/** Footsteps walking forward: the default "loading" for lists and pages. */
export function FootstepsLoader({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div role="status" className={cn("flex items-center gap-3 text-muted", className)}>
      <svg viewBox="0 0 96 24" className="h-6 w-24" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <g
            key={i}
            className="footstep"
            style={{ animationDelay: `${i * 0.25}s` }}
            transform={`translate(${i * 24} ${i % 2 ? 2 : 10})`}
            fill="currentColor"
          >
            <ellipse cx="8" cy="6" rx="4" ry="6" />
            <ellipse cx="8" cy="13.5" rx="2.6" ry="2" />
          </g>
        ))}
      </svg>
      <span className="text-sm font-medium">{label}…</span>
    </div>
  );
}

/** Spinning compass needle: for short waits on a single action. */
export function CompassLoader({
  className,
  label = "Working",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span role="status" className={cn("inline-flex", className)}>
      <svg viewBox="0 0 24 24" className="h-6 w-6 text-text" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
        <g className="needle-spin">
          <path d="M12 4.5 14 12h-4Z" fill="var(--sunrise-500)" />
          <path d="M12 19.5 14 12h-4Z" fill="currentColor" />
        </g>
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Faded paper block used as a skeleton while data streams in. */
export function PaperSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("paper-skeleton rounded-[var(--radius-ticket)]", className)}
    />
  );
}
