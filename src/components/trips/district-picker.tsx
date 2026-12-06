"use client";

import { useId, useMemo, useState } from "react";
import type { District, Division } from "@/lib/places";
import { cn } from "@/lib/utils";

type DistrictPickerProps = {
  /** Form field name; one hidden input per chosen district. */
  name: string;
  label: string;
  districts: District[];
  divisions: Division[];
  mode?: "single" | "multi";
  max?: number;
  value: number[];
  onChange: (ids: number[]) => void;
  error?: string;
  hint?: string;
};

/**
 * A field-map index of the 64 districts: type in English or Bangla, tap to stamp a place.
 * Chosen places show as numbered route tags above the list (order = route order).
 */
export function DistrictPicker({
  name,
  label,
  districts,
  divisions,
  mode = "multi",
  max = 10,
  value,
  onChange,
  error,
  hint,
}: DistrictPickerProps) {
  const uid = useId();
  const [query, setQuery] = useState("");
  const byId = useMemo(() => new Map(districts.map((d) => [d.id, d])), [districts]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (d: District) =>
      !q ||
      d.nameEn.toLowerCase().includes(q) ||
      d.slug.includes(q) ||
      d.nameBn.includes(query.trim());
    return divisions
      .map((div) => ({ div, items: districts.filter((d) => d.divisionId === div.id && match(d)) }))
      .filter((g) => g.items.length > 0);
  }, [districts, divisions, query]);

  const full = mode === "multi" && value.length >= max;

  function toggle(id: number) {
    if (mode === "single") {
      onChange(value[0] === id ? [] : [id]);
      return;
    }
    if (value.includes(id)) onChange(value.filter((v) => v !== id));
    else if (!full) onChange([...value, id]);
  }

  const describedBy = [error ? `${uid}-error` : null, hint ? `${uid}-hint` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <fieldset className="flex min-w-0 flex-col gap-2" aria-describedby={describedBy || undefined}>
      <legend className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
        {label}
      </legend>

      {value.map((id) => (
        <input key={id} type="hidden" name={name} value={id} />
      ))}

      {value.length > 0 ? (
        <ol className="flex flex-wrap gap-2" aria-label="Bachai kora district">
          {value.map((id, i) => {
            const d = byId.get(id);
            if (!d) return null;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => toggle(id)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-ticket)] border-[1.5px] border-dashed border-line-strong bg-raised pl-2 pr-3 text-sm font-semibold text-text hover:border-danger"
                  aria-label={`${d.nameEn} sorao`}
                >
                  {mode === "multi" ? (
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-forest text-[11px] text-[var(--paper-50)]">
                      {i + 1}
                    </span>
                  ) : null}
                  {d.nameEn}
                  <span className="font-normal text-muted">{d.nameBn}</span>
                  <span aria-hidden="true" className="text-muted">
                    ×
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      ) : null}

      <div className="relative">
        <label htmlFor={`${uid}-search`} className="sr-only">
          {label}: district khujo
        </label>
        <input
          id={`${uid}-search`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Khujo: Bandarban, সিলেট, cox…"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          className="w-full min-h-11 border-0 border-b-[1.5px] border-line-strong bg-transparent px-1 pb-1.5 pt-1 text-base text-text outline-none placeholder:text-muted/70 focus:border-[var(--focus)] aria-[invalid=true]:border-danger"
        />
      </div>

      <div className="max-h-64 overflow-y-auto rounded-[var(--radius-ticket)] border-[1.5px] border-line bg-raised px-2 py-1">
        {groups.length === 0 ? (
          <p className="px-1 py-3 text-sm text-muted">
            Ei namer kono district nai. Banan ta dekho.
          </p>
        ) : (
          groups.map(({ div, items }) => (
            <div key={div.id} className="py-1">
              <p className="sticky top-0 z-10 bg-raised px-1 pt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
                {div.nameEn} · {div.nameBn}
              </p>
              <ul className="flex flex-wrap gap-1 py-1">
                {items.map((d) => {
                  const on = value.includes(d.id);
                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        onClick={() => toggle(d.id)}
                        aria-pressed={on}
                        disabled={!on && full}
                        className={cn(
                          "min-h-11 rounded-[var(--radius-control)] border-[1.5px] px-3 text-left text-sm transition-colors disabled:opacity-40",
                          on
                            ? "border-[var(--ink-900)] bg-primary font-semibold text-primary-text dark:border-transparent"
                            : "border-transparent text-text hover:border-line-strong",
                        )}
                      >
                        {d.nameEn}{" "}
                        <span className={on ? "opacity-85" : "text-muted"}>{d.nameBn}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>

      {error ? (
        <p id={`${uid}-error`} role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${uid}-hint`} className="text-sm text-muted">
          {full ? `Shorbochcho ${max} ta. Ekta sorale arekta nite parbe.` : hint}
        </p>
      ) : null}
    </fieldset>
  );
}
