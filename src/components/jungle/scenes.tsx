import { cn } from "@/lib/utils";

/**
 * Bangladesh landscape scenes in our palette. Flat shapes, 2–4 layers, no images.
 * Each scene fills its box; give the wrapper a height.
 */
export type SceneName = "hill" | "river" | "tent" | "beach" | "tea";

type SceneProps = { name: SceneName; className?: string };

export function Scene({ name, className }: SceneProps) {
  const Comp = SCENES[name];
  return (
    <svg
      className={cn("block h-full w-full", className)}
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <Comp />
    </svg>
  );
}

function HillMist() {
  return (
    <>
      <rect width="400" height="200" fill="var(--surface-sunken)" />
      <circle cx="310" cy="60" r="22" fill="var(--tea-400)" opacity="0.8" />
      <path
        d="M0 110 60 70l50 30 60-55 70 50 50-30 110 60v75H0Z"
        fill="var(--river-600)"
        opacity="0.45"
      />
      <g className="mist">
        <ellipse cx="120" cy="118" rx="110" ry="10" fill="var(--mist)" opacity="0.6" />
        <ellipse cx="300" cy="110" rx="120" ry="9" fill="var(--mist)" opacity="0.55" />
      </g>
      <path d="M0 140c50-25 90-10 140-30s100 15 150-5 80 0 110-10v105H0Z" fill="var(--moss-600)" />
      <path d="M0 170c60-18 120-4 190-16s140 10 210-6v52H0Z" fill="var(--forest-900)" />
      <path d="m298 160 12-20 12 20Z" fill="var(--sunrise-500)" />
    </>
  );
}

function RiverLaunch() {
  return (
    <>
      <rect width="400" height="200" fill="var(--surface-sunken)" />
      <path d="M0 95c80-12 160 8 240-4s120 6 160 0v15H0Z" fill="var(--moss-600)" opacity="0.7" />
      <rect y="105" width="400" height="95" fill="var(--river-600)" opacity="0.85" />
      <path
        d="M20 130h50M120 150h70M260 128h60M300 170h80M40 178h60"
        stroke="var(--mist)"
        strokeWidth="2"
        opacity="0.5"
        strokeLinecap="round"
      />
      <g transform="translate(150 92)">
        <path d="M0 22h110l-14 16H12Z" fill="var(--paper-50)" />
        <rect x="18" y="6" width="74" height="16" fill="var(--clay-600)" />
        <rect x="34" y="-6" width="40" height="12" fill="var(--paper-100)" />
        <path d="M26 12h8M42 12h8M58 12h8M74 12h8" stroke="var(--paper-50)" strokeWidth="3" />
        <path d="M0 22h110" stroke="var(--forest-900)" strokeWidth="2" />
      </g>
      <path
        d="M20 100V60m0 0c-8 0-16 6-16 14m16-14c8 0 16 6 16 14m-16-14c-2-8 4-14 10-14"
        stroke="var(--forest-900)"
        strokeWidth="3"
        fill="none"
      />
    </>
  );
}

function TentStars() {
  return (
    <>
      <rect width="400" height="200" fill="#10241b" />
      {[
        [40, 30],
        [90, 60],
        [150, 25],
        [220, 50],
        [280, 20],
        [340, 45],
        [370, 80],
        [60, 95],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#e8d77a" opacity="0.9" />
      ))}
      <circle cx="320" cy="70" r="16" fill="#ede6d3" opacity="0.85" />
      <path d="M0 150c70-30 140-10 200-25s130 10 200-5v80H0Z" fill="#183126" />
      <path d="m170 170 40-60 40 60Z" fill="var(--sunrise-500)" />
      <path d="M210 110v60m-12 0 12-18 12 18" stroke="#10241b" strokeWidth="3" fill="none" />
      <circle cx="275" cy="168" r="5" fill="#f2b04a" />
      <path d="M0 175h400v25H0Z" fill="#0b1a14" />
    </>
  );
}

function BeachSunset() {
  return (
    <>
      <rect width="400" height="200" fill="var(--surface-sunken)" />
      <circle cx="200" cy="112" r="40" fill="var(--sunrise-500)" />
      <rect y="112" width="400" height="50" fill="var(--river-600)" />
      <path
        d="M150 124h100M170 136h60M185 148h30"
        stroke="var(--tea-400)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path d="M0 160c80-10 160 6 240-2s120 4 160 0v42H0Z" fill="var(--paper-200)" />
      <path d="M330 170c4-30 10-50 24-64" stroke="var(--forest-900)" strokeWidth="4" fill="none" />
      <path
        d="M354 106c-14-2-26 4-32 12m32-12c-4-12-16-18-28-16m28 16c10-8 24-6 30 2"
        stroke="var(--moss-600)"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
    </>
  );
}

function TeaGarden() {
  return (
    <>
      <rect width="400" height="200" fill="var(--surface-sunken)" />
      <path d="M0 90c90-30 200-20 400-10v120H0Z" fill="var(--leaf-400)" opacity="0.6" />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M0 ${120 + i * 22}c100-${18 - i * 3} 260-${14 - i * 2} 400 0`}
          stroke="var(--moss-600)"
          strokeWidth="14"
          fill="none"
          strokeLinecap="round"
        />
      ))}
      <path d="M300 128V80" stroke="var(--forest-900)" strokeWidth="4" />
      <circle cx="300" cy="70" r="22" fill="var(--forest-900)" />
    </>
  );
}

const SCENES: Record<SceneName, () => React.JSX.Element> = {
  hill: HillMist,
  river: RiverLaunch,
  tent: TentStars,
  beach: BeachSunset,
  tea: TeaGarden,
};
