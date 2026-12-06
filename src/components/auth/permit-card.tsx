import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Paper permit with punched notches. The drop-shadow sits on a wrapper because the
 * notch mask would clip a box-shadow.
 */
export function PermitCard({
  serial,
  title,
  intro,
  children,
  footer,
  tilt = "-rotate-[0.6deg]",
}: {
  serial: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  tilt?: string;
}) {
  return (
    <div className={cn("relative", tilt)}>
      <div style={{ filter: "drop-shadow(var(--shadow-paper))" }}>
        <section className="ticket-notch bg-surface px-6 pb-7 pt-6 sm:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">{serial}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-text sm:text-4xl">
            {title}
          </h1>
          {intro ? (
            <div className="mt-2 text-[15px] leading-relaxed text-muted">{intro}</div>
          ) : null}
          <div className="my-5 border-t-2 border-dashed border-line" aria-hidden="true" />
          {children}
        </section>
      </div>
      {footer ? <div className="mt-5 px-1 text-[15px] text-text/85">{footer}</div> : null}
    </div>
  );
}

/** Form-level message: error (danger) or success (moss) note pinned on the permit. */
export function FormNote({ tone, children }: { tone: "error" | "ok"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-[var(--radius-ticket)] border-[1.5px] border-dashed px-3 py-2.5 text-[15px] font-medium leading-snug",
        tone === "error" ? "border-danger text-danger" : "border-success text-success",
      )}
    >
      {children}
    </p>
  );
}
