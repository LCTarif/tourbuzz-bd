import { CompassMark, ContourLines, HillScene } from "@/components/jungle/landscape";

/**
 * Day 1 "coming soon" page: an expedition permit resting on a misty hill scene.
 * Pure server component, no client JavaScript.
 */
export default function ComingSoonPage() {
  return (
    <main className="paper-grain relative flex min-h-dvh flex-col overflow-hidden bg-bg">
      <ContourLines />

      <header className="relative z-10 flex items-center justify-between px-5 pt-6 sm:px-10">
        <span className="flex items-center gap-2 whitespace-nowrap font-display text-lg text-text">
          <CompassMark />
          TourBuzz BD
        </span>
        <span className="hidden rounded-[4px] border border-dashed border-line px-2 py-1 sm:inline text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
          Basecamp under construction
        </span>
      </header>

      <section className="relative z-10 mx-auto mt-10 w-full max-w-xl px-5 sm:mt-16 sm:ml-[12%]">
        {/* The mask punches the notches, so the shadow (drop-shadow) and the stamp live outside it. */}
        <div className="relative -rotate-1">
          <div style={{ filter: "drop-shadow(var(--shadow-paper))" }}>
            <article className="ticket-notch bg-surface px-6 pb-7 pt-6 sm:px-9">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
                Expedition permit · No. 064
              </p>
              <h1 className="mt-3 font-display text-4xl leading-tight text-text sm:text-5xl">
                Cholo ghurte jai!
              </h1>
              <p className="mt-3 max-w-md text-base leading-relaxed text-muted">
                Bondhu-der sathe trip: ke ashlei jacche, ke koto dilo, ticket kar kache, ar bashay
                ammu-ke jananor shohoj upay. Shob ek jaygay, ashche December 2026.
              </p>

              <div className="my-6 border-t-2 border-dashed border-line" aria-hidden="true" />

              <dl className="grid grid-cols-3 gap-3 text-sm">
                <PermitField label="Plan" value="Itinerary" />
                <PermitField label="Confirm" value="Ke jacche" />
                <PermitField label="Go" value="Guardian safe" />
              </dl>
            </article>
          </div>
          <Stamp />
        </div>

        <p className="mt-6 pl-1 font-display text-lg text-text/80">Plan. Confirm. Go. Remember.</p>
      </section>

      <HillScene />
    </main>
  );
}

function PermitField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">{label}</dt>
      <dd className="mt-1 font-medium text-text">{value}</dd>
    </div>
  );
}

/** Round rubber stamp with uneven ink, pressed in once on load. */
function Stamp() {
  return (
    <svg
      className="stamp-in absolute -right-2 -top-12 h-20 w-20 text-stamp sm:-right-8 sm:-top-8 sm:h-28 sm:w-28"
      viewBox="0 0 120 120"
      role="img"
      aria-label="Stamp: Coming December 2026"
    >
      <defs>
        <filter id="ink">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" result="t" />
          <feColorMatrix in="t" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.1 1.3" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="in" />
        </filter>
        <path id="ring" d="M60 60 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0" />
      </defs>
      <g filter="url(#ink)" fill="none" stroke="currentColor">
        <circle cx="60" cy="60" r="54" strokeWidth="4" />
        <circle cx="60" cy="60" r="31" strokeWidth="2" />
        <text fill="currentColor" stroke="none" fontSize="11" letterSpacing="3" fontWeight="600">
          <textPath href="#ring">TOURBUZZ BD · EXPEDITION ·</textPath>
        </text>
        <text
          x="60"
          y="57"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          fontSize="13"
          fontWeight="700"
        >
          DEC
        </text>
        <text
          x="60"
          y="73"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          fontSize="13"
          fontWeight="700"
        >
          2026
        </text>
      </g>
    </svg>
  );
}
