import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type LogbookColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  align?: "left" | "right";
};

/**
 * Ranger's logbook: dense ruled table on desktop, stacked entries on phones.
 * Used by the admin panel and ledger views.
 */
export function LogbookTable<Row>({
  columns,
  rows,
  rowKey,
  caption,
  className,
}: {
  columns: LogbookColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  caption: string;
  className?: string;
}) {
  return (
    <div className={cn("bg-surface", className)} style={{ boxShadow: "var(--shadow-paper)" }}>
      {/* Desktop / tablet */}
      <table className="hidden w-full border-collapse text-sm sm:table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-[1.5px] border-line-strong">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn(
                  "px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted",
                  c.align === "right" ? "text-right" : "text-left",
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-line last:border-0">
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn(
                    "px-4 py-2.5 text-text",
                    c.align === "right" && "text-right tabular-nums",
                  )}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Phone: each row becomes a small log entry */}
      <ul className="divide-y divide-line sm:hidden" aria-label={caption}>
        {rows.map((row) => (
          <li key={rowKey(row)} className="px-4 py-3">
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              {columns.map((c) => (
                <div key={c.key} className="contents">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                    {c.header}
                  </dt>
                  <dd className={cn("text-text", c.align === "right" && "tabular-nums")}>
                    {c.cell(row)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
