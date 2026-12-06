import type { ReactNode } from "react";
import { Scene, type SceneName } from "./scenes";
import { cn } from "@/lib/utils";

/**
 * Illustrated empty / error / offline state. A torn-out scene with a short,
 * friendly line and one clear action.
 */
export function EmptyState({
  scene = "tent",
  title,
  body,
  action,
  tone = "empty",
  className,
}: {
  scene?: SceneName;
  title: string;
  body: string;
  action?: ReactNode;
  tone?: "empty" | "error" | "offline";
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={cn("mx-auto flex max-w-sm flex-col items-center text-center", className)}
    >
      <div
        className="torn-top h-32 w-full overflow-hidden rounded-b-[var(--radius-ticket)] rotate-[-1.5deg]"
        style={{ boxShadow: "var(--shadow-paper)" }}
      >
        <Scene name={scene} />
      </div>
      {tone !== "empty" ? (
        <p
          className={cn(
            "mt-5 text-[10px] font-semibold uppercase tracking-[0.22em]",
            tone === "error" ? "text-danger" : "text-accent",
          )}
        >
          {tone === "error" ? "Something went wrong" : "You're offline"}
        </p>
      ) : null}
      <h3
        className={cn(
          "font-display text-2xl leading-tight text-text",
          tone === "empty" ? "mt-5" : "mt-1",
        )}
      >
        {title}
      </h3>
      <p className="mt-2 text-base text-muted">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
