import { Bus, CarFront, Plane, Ship, TrainFront } from "lucide-react";
import { LaunchIcon } from "./icons";
import { cn } from "@/lib/utils";

export type TransportMode = "bus" | "train" | "launch" | "boat" | "air" | "jeep";
export type BookingStatus = "booked" | "not_booked" | "cancelled";

const MODE_ICON = {
  bus: Bus,
  train: TrainFront,
  launch: LaunchIcon,
  boat: Ship,
  air: Plane,
  jeep: CarFront,
} as const;

const STATUS = {
  booked: { text: "Booked", className: "text-success border-success" },
  not_booked: { text: "Not booked", className: "text-accent border-accent" },
  cancelled: { text: "Cancelled", className: "text-danger border-danger" },
} as const;

type TicketStubProps = {
  mode: TransportMode;
  from: string;
  to: string;
  departs: string;
  operator: string;
  seat?: string;
  coach?: string;
  pnr?: string;
  status: BookingStatus;
  className?: string;
};

/** One journey leg printed like a real ticket stub. */
export function TicketStub({
  mode,
  from,
  to,
  departs,
  operator,
  seat = "—",
  coach = "—",
  pnr = "—",
  status,
  className,
}: TicketStubProps) {
  const Icon = MODE_ICON[mode];
  const s = STATUS[status];
  return (
    <div
      className={cn("relative min-w-0", className)}
      style={{ filter: "drop-shadow(var(--shadow-paper))" }}
    >
      <article
        className="ticket-notch flex rounded-[var(--radius-ticket)] bg-surface"
        style={{ ["--notch-y" as string]: "38%", ["--notch" as string]: "9px" }}
      >
        <div className="flex w-14 shrink-0 flex-col items-center justify-center gap-1 bg-forest text-[var(--paper-50)]">
          <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          <span className="text-[9px] font-bold uppercase tracking-[0.18em]">{mode}</span>
        </div>
        <div className="min-w-0 flex-1 px-4 py-3">
          <div className="flex flex-wrap items-baseline gap-x-2 font-display text-lg leading-snug text-text">
            <span>{from}</span>
            <span className="text-muted" aria-hidden="true">
              →
            </span>
            <span className="sr-only">to</span>
            <span>{to}</span>
          </div>
          <p className="text-sm text-muted">
            {operator} · {departs}
          </p>
          <dl className="mt-2 grid grid-cols-3 gap-2 border-t border-dashed border-line pt-2">
            <StubField label="Seat" value={seat} />
            <StubField label="Coach" value={coach} />
            <StubField label="PNR" value={pnr} />
          </dl>
        </div>
        <div className="flex items-start p-2">
          <span
            className={cn(
              "-rotate-6 rounded-[3px] border-2 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em]",
              s.className,
            )}
          >
            {s.text}
          </span>
        </div>
      </article>
    </div>
  );
}

function StubField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">{label}</dt>
      <dd className="truncate font-semibold tabular-nums text-text">{value}</dd>
    </div>
  );
}
