"use client";

import { useActionState, useMemo, useState } from "react";
import { FormNote } from "@/components/auth/permit-card";
import { Button } from "@/components/jungle/button";
import { Field, Input } from "@/components/jungle/field";
import { Scene } from "@/components/jungle/scenes";
import { TrailTicket } from "@/components/jungle/trail-ticket";
import type { District, Division } from "@/lib/places";
import { createTrip } from "@/lib/trip-actions";
import { durationLabel, routeLabel, tripDateLabel } from "@/lib/trip-format";
import { type CreateTripState, SCENES, type TripScene } from "@/lib/trip-schemas";
import { cn } from "@/lib/utils";
import { DistrictPicker } from "./district-picker";

const SCENE_LABELS: Record<TripScene, { en: string; bn: string }> = {
  hill: { en: "Hills", bn: "Pahar" },
  river: { en: "River", bn: "Nodi" },
  tent: { en: "Camping", bn: "Tabu" },
  beach: { en: "Beach", bn: "Shomudro" },
  tea: { en: "Tea garden", bn: "Cha bagan" },
};

const initial: CreateTripState = {};

/** The expedition plan form. A live ticket on the side shows the trip as it will look. */
export function CreateTripForm({
  districts,
  divisions,
}: {
  districts: District[];
  divisions: Division[];
}) {
  const [state, action, pending] = useActionState(createTrip, initial);
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [from, setFrom] = useState<number[]>([]);
  const [to, setTo] = useState<number[]>([]);
  const [scene, setScene] = useState<TripScene>("hill");
  const [budget, setBudget] = useState("");
  const e = state.fieldErrors ?? {};

  const names = useMemo(() => {
    const byId = new Map(districts.map((d) => [d.id, d.nameEn]));
    return to.map((id) => byId.get(id) ?? "").filter(Boolean);
  }, [districts, to]);
  const fromName = districts.find((d) => d.id === from[0])?.nameEn;

  const preview = (
    <TrailTicket
      featured
      title={title.trim() || "Tomar trip er nam"}
      route={fromName ? `${fromName} → ${routeLabel(names)}` : routeLabel(names)}
      dateLabel={tripDateLabel(startDate || null, endDate || null)}
      durationLabel={durationLabel(startDate || null, endDate || null)}
      confirmed={0}
      total={1}
      scene={scene}
    />
  );

  return (
    <form
      action={action}
      noValidate
      className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start"
    >
      <div className="flex min-w-0 flex-col gap-7">
        {state.error ? <FormNote tone="error">{state.error}</FormNote> : null}

        <Field id="title" label="Trip er nam" error={e.title}>
          <Input
            id="title"
            name="title"
            value={title}
            onChange={(ev) => setTitle(ev.target.value)}
            required
            maxLength={80}
            placeholder="Sajek e megher bhitore"
            aria-invalid={e.title ? true : undefined}
            aria-describedby={e.title ? "title-error" : undefined}
            className="font-display text-2xl"
          />
        </Field>

        <DistrictPicker
          name="startDistrict"
          label="Kotha theke shuru"
          mode="single"
          districts={districts}
          divisions={divisions}
          value={from}
          onChange={setFrom}
          error={e.startDistrict}
          hint="Optional. Beshirbhag trip Dhaka theke shuru hoy."
        />

        <DistrictPicker
          name="destinations"
          label="Kothay jabo"
          districts={districts}
          divisions={divisions}
          value={to}
          onChange={setTo}
          error={e.destinations}
          hint="Route er order e tap koro. Shorbochcho 10 ta."
        />

        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="startDate" label="Rowna (start)" error={e.startDate}>
            <Input
              id="startDate"
              name="startDate"
              type="date"
              value={startDate}
              onChange={(ev) => setStartDate(ev.target.value)}
              aria-invalid={e.startDate ? true : undefined}
              aria-describedby={e.startDate ? "startDate-error" : undefined}
            />
          </Field>
          <Field id="endDate" label="Fera (end)" error={e.endDate}>
            <Input
              id="endDate"
              name="endDate"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(ev) => setEndDate(ev.target.value)}
              aria-invalid={e.endDate ? true : undefined}
              aria-describedby={e.endDate ? "endDate-error" : undefined}
            />
          </Field>
        </div>

        <Field
          id="budget"
          label="Mot budget (৳)"
          error={e.budget}
          hint="Optional. Pore bodlano jabe."
        >
          <Input
            id="budget"
            name="budget"
            inputMode="decimal"
            placeholder="15,000"
            value={budget}
            onChange={(ev) => setBudget(ev.target.value)}
            aria-invalid={e.budget ? true : undefined}
            aria-describedby={e.budget ? "budget-error" : "budget-hint"}
            className="tabular-nums"
          />
        </Field>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
            Cover scene
          </legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {SCENES.map((s) => (
              <label key={s} className="group relative cursor-pointer">
                <input
                  type="radio"
                  name="scene"
                  value={s}
                  checked={scene === s}
                  onChange={() => setScene(s)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "block overflow-hidden rounded-[var(--radius-ticket)] border-[1.5px] transition-transform",
                    "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--focus)]",
                    scene === s
                      ? "-rotate-1 border-[var(--ink-900)] dark:border-accent"
                      : "border-line group-hover:border-line-strong",
                  )}
                  style={scene === s ? { boxShadow: "var(--shadow-paper)" } : undefined}
                >
                  <span className="block h-16">
                    <Scene name={s} />
                  </span>
                  <span className="flex min-h-11 flex-col justify-center bg-surface px-2 py-1 text-xs">
                    <span className="font-semibold text-text">{SCENE_LABELS[s].bn}</span>
                    <span className="text-muted">{SCENE_LABELS[s].en}</span>
                  </span>
                </span>
              </label>
            ))}
          </div>
          {e.scene ? <p className="text-sm font-medium text-danger">{e.scene}</p> : null}
        </fieldset>

        <div className="lg:hidden">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
            Ticket preview
          </p>
          {preview}
        </div>

        <Button
          type="submit"
          variant="cta"
          size="lg"
          disabled={pending}
          className="self-start px-8"
        >
          {pending ? "Trail banano hocche…" : "Trail e nami!"}
        </Button>
      </div>

      <aside className="sticky top-6 hidden lg:block" aria-label="Ticket preview">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
          Ticket preview
        </p>
        {preview}
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Trip banalei ekta 6-akkhorer invite code pabe. Oita bondhuder dile tara join korte parbe.
        </p>
      </aside>
    </form>
  );
}
