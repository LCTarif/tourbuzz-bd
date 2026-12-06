import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TrailStop = {
  id: string;
  time: string;
  title: string;
  detail?: string;
  /** Icon shown on the trail marker. */
  icon?: ReactNode;
  done?: boolean;
};

/**
 * Vertical dotted trail. Used for itinerary days, journey legs and guardian check-ins.
 */
export function TrailTimeline({ stops, className }: { stops: TrailStop[]; className?: string }) {
  return (
    <ol className={cn("relative", className)}>
      {stops.map((stop, i) => (
        <li key={stop.id} className="relative flex gap-4 pb-6 last:pb-0">
          {i < stops.length - 1 ? (
            <span
              aria-hidden="true"
              className="absolute left-[19px] top-10 bottom-0 w-0 border-l-[2.5px] border-dotted border-line-strong"
            />
          ) : null}
          <span
            className={cn(
              "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-[1.5px] [&_svg]:h-5 [&_svg]:w-5",
              stop.done
                ? "border-transparent bg-moss text-[var(--paper-50)]"
                : "border-line-strong bg-bg text-text",
            )}
          >
            {stop.icon ?? <span className="h-2 w-2 rounded-full bg-current" />}
          </span>
          <div className="min-w-0 pt-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted tabular-nums">
              {stop.time}
            </p>
            <p className="font-semibold text-text">{stop.title}</p>
            {stop.detail ? <p className="text-sm text-muted">{stop.detail}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
