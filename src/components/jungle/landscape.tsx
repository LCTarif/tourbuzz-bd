/** Shared landscape pieces: hills with mist, contour lines, the compass logo glyph. */
/** Layered hills of Sajek/Bandarban with drifting mist. */
export function HillScene() {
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
export function ContourLines() {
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
export function CompassMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 4 L14.5 12 L12 20 L9.5 12 Z" fill="var(--sunrise-500)" />
      <path d="M12 12 L14.5 12 L12 20 L9.5 12 Z" fill="currentColor" opacity="0.85" />
    </svg>
  );
}
