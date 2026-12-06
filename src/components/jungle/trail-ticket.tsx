import { Scene, type SceneName } from "./scenes";
import { Stamp } from "./stamp";
import { cn } from "@/lib/utils";

type TrailTicketProps = {
  title: string;
  /** e.g. "Rangamati · Khagrachhari" */
  route: string;
  dateLabel: string;
  /** e.g. "3 din" */
  durationLabel: string;
  confirmed: number;
  total: number;
  scene?: SceneName;
  /** Shows a CONFIRMED stamp when the trip is locked. */
  locked?: boolean;
  featured?: boolean;
  className?: string;
};

/**
 * A trip as an expedition ticket: illustrated window + body on the left,
 * perforated stub with the date on the right. Notches are punched by a mask,
 * so the shadow is a drop-shadow on the wrapper.
 */
export function TrailTicket({
  title,
  route,
  dateLabel,
  durationLabel,
  confirmed,
  total,
  scene = "hill",
  locked = false,
  featured = false,
  className,
}: TrailTicketProps) {
  return (
    <div
      className={cn("relative min-w-0", className)}
      style={{ filter: "drop-shadow(var(--shadow-paper))" }}
    >
      <article
        className="ticket-notch flex overflow-hidden rounded-[var(--radius-ticket)] bg-surface"
        style={{ ["--notch-y" as string]: "50%" }}
      >
        <div className="min-w-0 flex-1">
          <div className={cn("relative overflow-hidden", featured ? "h-28" : "h-16")}>
            <Scene name={scene} />
          </div>
          <div className="px-4 pb-4 pt-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
              Expedition · {durationLabel}
            </p>
            <h3
              className={cn(
                "mt-1 truncate font-display leading-tight text-text",
                featured ? "text-2xl" : "text-xl",
              )}
            >
              {title}
            </h3>
            <p className="mt-0.5 truncate text-sm text-muted">{route}</p>
            <ConfirmTrail confirmed={confirmed} total={total} />
          </div>
        </div>

        <div className="perforation-v w-3 shrink-0" aria-hidden="true" />

        <div className="flex w-20 shrink-0 flex-col items-center justify-center gap-1 bg-raised px-2 text-center">
          <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">
            Departs
          </span>
          <span className="font-display text-lg leading-none text-text">{dateLabel}</span>
        </div>
      </article>

      {locked ? (
        <Stamp
          label="CONFIRMED"
          tone="good"
          rotate={-12}
          className="absolute -top-3 right-14 h-20 w-20"
        />
      ) : null}
    </div>
  );
}

/** Footprints fill in along a trail as people confirm. */
function ConfirmTrail({ confirmed, total }: { confirmed: number; total: number }) {
  const steps = Math.max(total, 1);
  return (
    <div className="mt-3">
      <div className="flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: steps }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-2 flex-1 rounded-full",
              i < confirmed ? "bg-leaf" : "border border-dashed border-line-strong",
            )}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs font-medium text-muted">
        <span className="font-semibold text-text">{confirmed}</span> of {total} confirmed
      </p>
    </div>
  );
}
