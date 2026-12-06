"use client";

import { useEffect, useState } from "react";

const LEAVES = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 7) * 0.12,
  duration: 1.8 + ((i * 13) % 10) / 10,
  size: 14 + ((i * 7) % 12),
  spin: i % 2 === 0 ? 1 : -1,
  color: ["var(--leaf-400)", "var(--moss-600)", "var(--tea-400)", "var(--sunrise-500)"][i % 4],
}));

/** A short fall of leaves when a trip is created. Skipped for reduced motion; never blocks taps. */
export function LeafConfetti() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const t = window.setTimeout(() => setOn(false), 3200);
    return () => window.clearTimeout(t);
  }, []);
  if (!on) return null;

  return (
    <div
      className="leaf-confetti pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {LEAVES.map((l, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="leaf-fall absolute -top-8"
          style={
            {
              left: `${l.left}%`,
              width: l.size,
              height: l.size,
              color: l.color,
              animationDelay: `${l.delay}s`,
              animationDuration: `${l.duration}s`,
              "--leaf-spin": `${l.spin * 540}deg`,
            } as React.CSSProperties
          }
        >
          <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" fill="currentColor" />
          <path d="M4 20 14 10" stroke="var(--forest-900)" strokeWidth="1.2" opacity=".5" />
        </svg>
      ))}
    </div>
  );
}
