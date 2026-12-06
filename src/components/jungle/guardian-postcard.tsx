import { ShieldHeartIcon } from "./icons";
import { Stamp } from "./stamp";
import { cn } from "@/lib/utils";

export type GuardianStatus = "safe" | "on_the_way" | "overdue" | "sos" | "home";

const STATUS = {
  safe: { title: "Safe", tone: "good", stamp: "SAFE" },
  on_the_way: { title: "On the way", tone: "info", stamp: "ROANA" },
  overdue: { title: "No update yet", tone: "warn", stamp: "" },
  sos: { title: "Needs help", tone: "danger", stamp: "" },
  home: { title: "Safely home", tone: "good", stamp: "HOME" },
} as const;

const TONE_BAR = {
  good: "bg-success",
  info: "bg-info",
  warn: "bg-accent-fill",
  danger: "bg-danger",
} as const;

/**
 * Big, calm status card for parents. Large text, one clear message,
 * red only for a real SOS. Written to be read by someone who never used the app.
 */
export function GuardianPostcard({
  traveller,
  status,
  lastUpdate,
  place,
  note,
  className,
}: {
  traveller: string;
  status: GuardianStatus;
  /** e.g. "25 minutes ago (9:12 PM)" */
  lastUpdate: string;
  place: string;
  note?: string;
  className?: string;
}) {
  const s = STATUS[status];
  return (
    <section
      aria-live="polite"
      className={cn("paper-grain relative overflow-hidden rounded-[4px] bg-surface", className)}
      style={{ boxShadow: "var(--shadow-lift)" }}
    >
      <div className={cn("h-2", TONE_BAR[s.tone])} />
      <div className="relative p-5 sm:p-7">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-muted">
          <ShieldHeartIcon className="h-5 w-5" /> {traveller}
        </p>
        <p
          className={cn(
            "mt-3 font-display text-4xl leading-tight sm:text-5xl",
            status === "sos" ? "text-danger" : "text-text",
          )}
        >
          {s.title}
        </p>
        <dl className="mt-4 space-y-1 text-lg">
          <div className="flex flex-wrap gap-x-2">
            <dt className="text-muted">Last update:</dt>
            <dd className="font-semibold text-text">{lastUpdate}</dd>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <dt className="text-muted">Place:</dt>
            <dd className="font-semibold text-text">{place}</dd>
          </div>
        </dl>
        {note ? (
          <p className="mt-4 border-t border-dashed border-line pt-3 text-base text-muted">
            {note}
          </p>
        ) : null}
        {s.stamp ? (
          <Stamp
            label={s.stamp}
            tone="good"
            rotate={-10}
            className="absolute right-3 top-6 h-20 w-20 opacity-90 sm:right-6 sm:h-24 sm:w-24"
          />
        ) : null}
      </div>
    </section>
  );
}
