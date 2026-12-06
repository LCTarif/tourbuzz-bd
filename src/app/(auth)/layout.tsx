import Link from "next/link";
import { CompassMark, ContourLines, HillScene } from "@/components/jungle/landscape";
import { ThemeToggle } from "@/components/theme-toggle";

/** Sign-in pages: a permit on the desk at the trailhead, hills behind. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="paper-grain relative flex min-h-dvh flex-col overflow-hidden bg-bg">
      <ContourLines />
      <header className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-10">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2 whitespace-nowrap font-display text-lg text-text"
        >
          <CompassMark />
          TourBuzz BD
        </Link>
        <ThemeToggle />
      </header>
      <div className="relative z-10 mx-auto w-full max-w-md px-5 pb-4 pt-8 sm:pt-12">
        {children}
      </div>
      <HillScene />
    </main>
  );
}
