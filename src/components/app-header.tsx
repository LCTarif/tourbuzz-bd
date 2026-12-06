import Link from "next/link";
import { Button } from "@/components/jungle/button";
import { CompassMark } from "@/components/jungle/landscape";
import { ThemeToggle } from "@/components/theme-toggle";
import { signOut } from "@/lib/auth-actions";

/** Top bar for signed-in pages: logo (or a back link), theme switch, logout. */
export function AppHeader({ back }: { back?: { href: string; label: string } }) {
  return (
    <header className="relative z-10 flex items-center justify-between gap-3 px-5 pt-5 sm:px-10">
      {back ? (
        <Link
          href={back.href}
          className="flex min-h-11 items-center gap-2 text-[15px] font-semibold text-text hover:text-accent"
        >
          <span aria-hidden="true">←</span>
          {back.label}
        </Link>
      ) : (
        <Link
          href="/basecamp"
          className="flex min-h-11 items-center gap-2 font-display text-lg text-text"
        >
          <CompassMark />
          <span className="whitespace-nowrap">TourBuzz BD</span>
        </Link>
      )}
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="sm" className="min-h-11">
            Logout
          </Button>
        </form>
      </div>
    </header>
  );
}
