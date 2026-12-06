"use client";

import { useState } from "react";
import { Button } from "@/components/jungle/button";
import { Field, Input, Select, Textarea } from "@/components/jungle/field";
import { FieldNotes } from "@/components/jungle/field-notes";
import { CompassLoader } from "@/components/jungle/loaders";

/** Styleguide-only demo of the Field Notes modal with a sample form. */
export function FieldNotesDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="cta" onClick={() => setOpen(true)}>
          Open field notes
        </Button>
        <span className="inline-flex items-center gap-2 text-sm text-muted">
          <CompassLoader /> Compass loader
        </span>
      </div>
      <FieldNotes
        open={open}
        onClose={() => setOpen(false)}
        title="Notun khoroch"
        kicker="Field notes · Sajek trip"
      >
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
          }}
        >
          <Field id="sg-what" label="Ki khoroch">
            <Input id="sg-what" placeholder="Chander gari bhara" />
          </Field>
          <Field id="sg-amount" label="Amount (৳)" hint="Shudhu shonkha, jemon 2400">
            <Input id="sg-amount" inputMode="numeric" placeholder="2400" />
          </Field>
          <Field id="sg-cat" label="Category">
            <Select id="sg-cat" defaultValue="transport">
              <option value="food">Food</option>
              <option value="transport">Transport</option>
              <option value="stay">Stay</option>
            </Select>
          </Field>
          <Field id="sg-note" label="Note" error="Ei note ta ektu choto koro">
            <Textarea
              id="sg-note"
              aria-invalid="true"
              aria-describedby="sg-note-error"
              defaultValue="Ruiluipara theke Konglak, 2 ta jeep"
            />
          </Field>
          <div className="flex gap-3">
            <Button type="submit" variant="primary">
              Save
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </FieldNotes>
    </>
  );
}
