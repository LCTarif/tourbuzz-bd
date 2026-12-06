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
          <feColorMatrix in="t" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.2 1.4" result="m" />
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

/** Layered hills of Sajek/Bandarban with drifting mist. */
function HillScene() {
  return (
    <div className="pointer-events-none relative mt-auto h-56 w-full sm:h-72" aria-hidden="true">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <path
          d="M0 170 C160 110 260 140 380 100 C520 55 640 120 760 90 C900 55 1020 110 1160 80 C1280 55 1380 90 1440 80 V320 H0Z"
          fill="var(--river-600)"
          opacity="0.35"
        />
        <path
          d="M0 220 C140 170 280 200 420 160 C560 120 680 190 840 150 C980 115 1120 175 1260 140 C1350 120 1410 135 1440 130 V320 H0Z"
          fill="var(--moss-600)"
          opacity="0.75"
        />
        <g className="mist">
          <ellipse cx="380" cy="200" rx="260" ry="22" fill="var(--mist)" opacity="0.55" />
          <ellipse cx="1060" cy="185" rx="300" ry="20" fill="var(--mist)" opacity="0.5" />
        </g>
        <path
          d="M0 270 C180 235 320 260 480 235 C640 210 760 255 940 230 C1100 208 1260 250 1440 225 V320 H0Z"
          fill="var(--forest-900)"
        />
        {/* tiny tent on the front ridge */}
        <path d="M1105 236 L1125 206 L1145 236 Z" fill="var(--sunrise-500)" />
        <path d="M1125 206 L1125 236" stroke="var(--forest-900)" strokeWidth="2" />
      </svg>
    </div>
  );
}

/** Topographic contour lines in the background. */
function ContourLines() {
  return (
    <svg
      className="pointer-events-none absolute -right-24 -top-16 h-[480px] w-[480px] text-line"
      viewBox="0 0 200 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.6"
      aria-hidden="true"
    >
      {[20, 34, 48, 62, 76, 90].map((r, i) => (
        <path
          key={r}
          d={`M${100 - r} 100 C${100 - r} ${100 - r * 0.8} ${100 + r * 0.6} ${100 - r * 1.05} ${100 + r} ${100 - i * 3} C${100 + r * 1.1} ${100 + r * 0.7} ${100 - r * 0.4} ${100 + r} ${100 - r} 100Z`}
        />
      ))}
    </svg>
  );
}

/** Small compass mark used as the logo glyph. */
function CompassMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 4 L14.5 12 L12 20 L9.5 12 Z" fill="var(--sunrise-500)" />
      <path d="M12 12 L14.5 12 L12 20 L9.5 12 Z" fill="currentColor" opacity="0.85" />
    </svg>
  );
}
