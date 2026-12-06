import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FormNote } from "@/components/auth/permit-card";
import { Button } from "@/components/jungle/button";
import { VineHeading } from "@/components/jungle/dividers";
import { EmptyState } from "@/components/jungle/empty-state";
import { CompassMark, ContourLines } from "@/components/jungle/landscape";
import { PaperSkeleton } from "@/components/jungle/loaders";
import { ThemeToggle } from "@/components/theme-toggle";
import { signOut } from "@/lib/auth-actions";
import { requireViewer } from "@/lib/dal";

export const metadata: Metadata = { title: "Basecamp — TourBuzz BD" };

/** Home after sign-in. Day 3: greeting + sign out. Trips arrive on Day 5. */
export default function BasecampPage({ searchParams }: PageProps<"/basecamp">) {
  return (
    <main className="paper-grain relative min-h-dvh overflow-hidden bg-bg">
      <ContourLines />
      <header className="relative z-10 flex items-center justify-between gap-3 px-5 pt-5 sm:px-10">
        <Link
          href="/basecamp"
          className="flex min-h-11 items-center gap-2 font-display text-lg text-text"
        >
          <CompassMark />
          <span className="whitespace-nowrap">TourBuzz BD</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm" className="min-h-11">
              Logout
            </Button>
          </form>
        </div>
      </header>

      <div className="relative z-10 mx-auto w-full max-w-2xl px-5 pb-16 pt-8">
        <Suspense fallback={<WelcomeSkeleton />}>
          <Welcome searchParams={searchParams} />
        </Suspense>

        <div className="mt-12">
          <VineHeading kicker="Tomar trip gulo">Trail board</VineHeading>
          <EmptyState
            className="mt-6"
            scene="tent"
            title="Ekhono kono trip nai"
            body="Shiggiri ekhane trip banano ar bondhuder invite kora jabe. Tent ta ready, trail ta ashche."
          />
        </div>
      </div>
    </main>
  );
}

async function Welcome({ searchParams }: Pick<PageProps<"/basecamp">, "searchParams">) {
  const viewer = await requireViewer();
  const { password } = await searchParams;
  return (
    <section className="flex flex-col gap-4">
      {password === "updated" ? (
        <FormNote tone="ok">Password bodle gese. Ekhon theke notun ta diye login koro.</FormNote>
      ) : null}
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
        Basecamp · Signed in
      </p>
      <h1 className="font-display text-4xl leading-tight text-text sm:text-5xl">
        Shagotom, <span className="text-accent">{viewer.fullName}</span>!
      </h1>
      <p className="text-base text-muted">
        Tomar permit active. Login kora ache{" "}
        <span className="font-medium text-text">{viewer.email}</span> diye.
      </p>
    </section>
  );
}

function WelcomeSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <PaperSkeleton className="h-4 w-40" />
      <PaperSkeleton className="h-12 w-3/4" />
      <PaperSkeleton className="h-5 w-2/3" />
    </div>
  );
}
