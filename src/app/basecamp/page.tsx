import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { FormNote } from "@/components/auth/permit-card";
import { buttonVariants } from "@/components/jungle/button";
import { VineHeading } from "@/components/jungle/dividers";
import { EmptyState } from "@/components/jungle/empty-state";
import { ContourLines } from "@/components/jungle/landscape";
import { PaperSkeleton } from "@/components/jungle/loaders";
import { Stamp } from "@/components/jungle/stamp";
import { TrailTicket } from "@/components/jungle/trail-ticket";
import { CopyCode } from "@/components/trips/copy-code";
import { LeafConfetti } from "@/components/trips/leaf-confetti";
import { requireViewer } from "@/lib/dal";
import { durationLabel, routeLabel, tripDateLabel } from "@/lib/trip-format";
import { getMyTrips, type MyTrip } from "@/lib/trips";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Basecamp — TourBuzz BD" };

type Search = PageProps<"/basecamp">["searchParams"];

/** Home after sign-in: greeting, the next trip as a big ticket, the rest as a stack of stubs. */
export default function BasecampPage({ searchParams }: PageProps<"/basecamp">) {
  return (
    <main className="paper-grain relative min-h-dvh overflow-hidden bg-bg pb-32">
      <ContourLines />
      <AppHeader />

      <div className="relative z-10 mx-auto w-full max-w-3xl px-5 pt-8">
        <Suspense fallback={<WelcomeSkeleton />}>
          <Welcome searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<BoardSkeleton />}>
          <TrailBoard searchParams={searchParams} />
        </Suspense>
      </div>

      <NewTripBar />
    </main>
  );
}

async function Welcome({ searchParams }: { searchParams: Search }) {
  const viewer = await requireViewer();
  const { password } = await searchParams;
  const firstName = viewer.fullName.split(" ")[0];

  return (
    <section className="flex flex-col gap-4">
      {password === "updated" ? (
        <FormNote tone="ok">Password bodle gese. Ekhon theke notun ta diye login koro.</FormNote>
      ) : null}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">Basecamp</p>
          <h1 className="mt-1 font-display text-4xl leading-tight text-text sm:text-5xl">
            Ki khobor, <span className="text-accent">{firstName}</span>?
          </h1>
          <p className="mt-2 text-base text-muted">Porer trail kothay?</p>
        </div>
        {viewer.homeDistrict ? (
          <div className="shrink-0 rotate-2 rounded-[var(--radius-ticket)] border-[1.5px] border-dashed border-line-strong bg-surface px-3 py-2 text-right">
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-muted">
              Home base
            </p>
            <p className="font-display text-lg leading-tight text-text">
              {viewer.homeDistrict.nameEn}
            </p>
            <p className="text-sm text-muted">{viewer.homeDistrict.nameBn}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

async function TrailBoard({ searchParams }: { searchParams: Search }) {
  let trips: MyTrip[];
  try {
    trips = await getMyTrips();
  } catch {
    return (
      <EmptyState
        className="mt-12"
        tone="error"
        scene="river"
        title="Trip gulo ashlo na"
        body="Network ba server e shomossha. Ektu por page ta reload koro."
      />
    );
  }
  const { new: newId } = await searchParams;
  const fresh = typeof newId === "string" ? trips.find((t) => t.id === newId) : undefined;

  if (trips.length === 0) {
    return (
      <EmptyState
        className="mt-14"
        scene="tent"
        title="Ekhono kono trip nai"
        body="Jungle opekkhay ache. Prothom trip ta banao, ba bondhur kach theke invite code nao."
        action={
          <Link href="/trips/new" className={buttonVariants({ variant: "cta", size: "lg" })}>
            Prothom trip banao
          </Link>
        }
      />
    );
  }

  const active = trips.filter((t) => t.status !== "completed" && t.status !== "cancelled");
  const past = trips.filter((t) => t.status === "completed" || t.status === "cancelled");
  const [next, ...rest] = active;

  return (
    <>
      {fresh ? <FreshTrip trip={fresh} /> : null}

      {next ? (
        <section className="mt-10" aria-labelledby="next-trail">
          <VineHeading kicker="Shamner trail">
            <span id="next-trail">Next stop</span>
          </VineHeading>
          <div className="mt-5 -rotate-[0.6deg]">
            <TicketFor trip={next} featured />
          </div>
        </section>
      ) : null}

      {rest.length > 0 ? (
        <section className="mt-12" aria-labelledby="more-trails">
          <VineHeading kicker={`${rest.length} ta aro`}>
            <span id="more-trails">Aro trail</span>
          </VineHeading>
          <ul className="mt-5 flex flex-col">
            {rest.map((t, i) => (
              <li
                key={t.id}
                className={cn(i > 0 && "-mt-2", i % 2 ? "rotate-[0.5deg]" : "-rotate-[0.4deg]")}
              >
                <TicketFor trip={t} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {past.length > 0 ? (
        <section className="mt-12 opacity-80" aria-labelledby="past-trails">
          <VineHeading kicker="Smriti">
            <span id="past-trails">Purono trail</span>
          </VineHeading>
          <ul className="mt-5 flex flex-col gap-3">
            {past.map((t) => (
              <li key={t.id}>
                <TicketFor trip={t} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

function TicketFor({ trip, featured = false }: { trip: MyTrip; featured?: boolean }) {
  const names = trip.districts.map((d) => d.name_en);
  return (
    <TrailTicket
      featured={featured}
      title={trip.title}
      route={
        trip.startDistrict
          ? `${trip.startDistrict.name_en} → ${routeLabel(names)}`
          : routeLabel(names)
      }
      dateLabel={tripDateLabel(trip.startDate, trip.endDate)}
      durationLabel={durationLabel(trip.startDate, trip.endDate)}
      confirmed={trip.confirmed}
      total={Math.max(trip.members, 1)}
      scene={trip.scene}
      locked={trip.status === "locked"}
    />
  );
}

/** Shown once after creating a trip: leaves fall, the invite code is ready to share. */
function FreshTrip({ trip }: { trip: MyTrip }) {
  return (
    <section
      className="relative mt-8 rounded-[var(--radius-ticket)] border-[1.5px] border-success bg-surface p-5 pr-24"
      style={{ boxShadow: "var(--shadow-paper)" }}
      aria-live="polite"
    >
      <LeafConfetti />
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-success">
        Trail ready
      </p>
      <h2 className="mt-1 font-display text-2xl leading-tight text-text">
        &ldquo;{trip.title}&rdquo; banano holo!
      </h2>
      <p className="mt-1 text-[15px] text-muted">
        Ei code ta bondhuder pathao, tara join korte parbe:
      </p>
      <div className="mt-3">
        <CopyCode code={trip.inviteCode} />
      </div>
      <Stamp
        label="NEW"
        ring="TOURBUZZ BD · NOTUN TRAIL ·"
        tone="good"
        rotate={10}
        animate
        className="absolute right-3 top-3 h-20 w-20"
      />
    </section>
  );
}

/** Sticky sunrise action bar, thumb-reachable on phones. */
function NewTripBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t-[1.5px] border-line-strong bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-3">
        <p className="hidden text-sm text-muted sm:block">
          Notun jaygay jabe? Trail ta ekhoni ankho.
        </p>
        <Link
          href="/trips/new"
          className={cn(buttonVariants({ variant: "cta", size: "lg" }), "w-full sm:w-auto")}
        >
          + Notun trip
        </Link>
      </div>
    </div>
  );
}

function WelcomeSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <PaperSkeleton className="h-4 w-28" />
      <PaperSkeleton className="h-12 w-3/4" />
      <PaperSkeleton className="h-5 w-1/3" />
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div className="mt-10 flex flex-col gap-4" aria-busy="true">
      <PaperSkeleton className="h-6 w-40" />
      <PaperSkeleton className="h-52" />
      <PaperSkeleton className="h-28" />
    </div>
  );
}
