"use server";

import { redirect } from "next/navigation";
import { getViewer } from "./dal";
import { type CreateTripState, createTripSchema, readCreateTripForm } from "./trip-schemas";
import { createClient } from "./supabase/server";

const DB_ERRORS: Record<string, string> = {
  bad_title: "Trip er nam ta thik koro.",
  bad_dates: "Tarikh gulo thik koro.",
  trip_too_long: "Trip 60 din er beshi hobe na.",
  too_many_districts: "Ekta trip e 10 tar beshi district na.",
  too_many_trips: "Ek ghontay 10 tar beshi trip banano jabe na. Ektu por try koro.",
  bad_scene: "Ekta cover scene bachai koro.",
  bad_budget: "Budget ta thik koro.",
};

export async function createTrip(
  _prev: CreateTripState,
  formData: FormData,
): Promise<CreateTripState> {
  // Authorise inside the action too, never trust the page that rendered the form.
  if (!(await getViewer())) redirect("/login?next=/trips/new");

  const parsed = createTripSchema.safeParse(readCreateTripForm(formData));
  if (!parsed.success) {
    const fieldErrors: CreateTripState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]) as keyof NonNullable<CreateTripState["fieldErrors"]>;
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }

  const t = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_trip", {
    p_title: t.title,
    p_start: t.startDate ?? null,
    p_end: t.endDate ?? null,
    p_district_ids: t.destinations,
    p_start_district: t.startDistrict ?? null,
    p_scene: t.scene,
    p_budget_paisa: t.budget,
  });

  if (error || !data) {
    const key = Object.keys(DB_ERRORS).find((k) => error?.message?.includes(k));
    return { error: key ? DB_ERRORS[key] : "Trip banano gelo na. Abar try koro." };
  }

  redirect(`/basecamp?new=${encodeURIComponent(String(data))}`);
}
