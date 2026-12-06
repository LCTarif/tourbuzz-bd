import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { EmptyState } from "@/components/jungle/empty-state";
import { ContourLines } from "@/components/jungle/landscape";
import { PaperSkeleton } from "@/components/jungle/loaders";
import { CreateTripForm } from "@/components/trips/create-trip-form";
import { getPlaces, type Places } from "@/lib/places";

export const metadata: Metadata = { title: "Notun trip — TourBuzz BD" };

/** Create Trip: an expedition plan written on a torn notebook page. */
export default function NewTripPage() {
  return (
    <main className="paper-grain relative min-h-dvh overflow-hidden bg-bg pb-20">
      <ContourLines />
      <AppHeader back={{ href: "/basecamp", label: "Basecamp" }} />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 pt-8 sm:px-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
          Expedition plan · Form T-1
        </p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-text sm:text-5xl">
          Notun trail ankbo
        </h1>
        <p className="mt-2 max-w-xl text-base text-muted">
          Nam, kothay jabe, kobe jabe. Baki shob (ke jacche, hisab, ticket) trip er bhitore korbe.
        </p>

        <section
          className="torn-top mt-8 bg-surface px-5 pb-10 pt-10 sm:px-10"
          style={{ boxShadow: "var(--shadow-paper)" }}
        >
          <Suspense fallback={<FormSkeleton />}>
            <PlannerForm />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

async function PlannerForm() {
  let places: Places;
  try {
    places = await getPlaces();
  } catch {
    return (
      <EmptyState
        tone="error"
        scene="river"
        title="District list ashlo na"
        body="Network ba server e shomossha. Page ta reload kore abar dekho."
      />
    );
  }
  return <CreateTripForm districts={places.districts} divisions={places.divisions} />;
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <PaperSkeleton className="h-12 w-2/3" />
      <PaperSkeleton className="h-40" />
      <PaperSkeleton className="h-40" />
      <PaperSkeleton className="h-12 w-1/2" />
    </div>
  );
}
