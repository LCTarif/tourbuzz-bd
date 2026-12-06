import type { SVGProps } from "react";

/**
 * TourBuzz identity icons. Same grid (24), stroke width (1.75) and round joins as Lucide,
 * so they sit next to Lucide icons without looking foreign.
 */
type IconProps = SVGProps<SVGSVGElement> & { title?: string };

function Svg({ title, children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9.25" />
      <path d="M12 4.5 14.4 12 12 19.5 9.6 12Z" fill="currentColor" fillOpacity="0.18" />
      <path d="M12 4.5 14.4 12H9.6Z" fill="currentColor" />
    </Svg>
  );
}

export function TentIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 20 12 5l9 15Z" />
      <path d="M12 5v15M9 20l3-5 3 5" />
      <path d="M2 20h20" />
    </Svg>
  );
}

export function LaunchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 15h18l-2.5 4h-13Z" />
      <path d="M6 15v-4h12v4M9 11V8h6v3" />
      <path d="M2 21c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1" />
    </Svg>
  );
}

export function HillIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m2 19 6.5-10 4 6 2.5-3.5L22 19Z" />
      <path d="M17 5.5a2 2 0 1 0 0-.1" />
    </Svg>
  );
}

export function LeafIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 19C5 10 10 5 20 4c0 9-5 15-13 15" />
      <path d="M5 19 13 11" />
    </Svg>
  );
}

export function StampIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 3h6v4l-1.5 4h-3L9 7Z" />
      <path d="M5 14h14v3H5Z" />
      <path d="M4 21h16" />
    </Svg>
  );
}

export function TicketIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4Z" />
      <path d="M15 6v2M15 11v2M15 16v2" />
    </Svg>
  );
}

export function ShieldHeartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 21s-7.5-3-7.5-9.5V5.5L12 3l7.5 2.5v6C19.5 18 12 21 12 21Z" />
      <path
        d="M12 15.5s-3-1.9-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.1-3 4-3 4Z"
        fill="currentColor"
      />
    </Svg>
  );
}

export function TeaCupIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" />
      <path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 3c-.8 1 .8 2 0 3M12 3c-.8 1 .8 2 0 3" />
      <path d="M3 21h14" />
    </Svg>
  );
}

export function FootprintsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 14c-1.2-2-1.5-5 .3-6.2S9.6 9 9.4 12c-.1 1.3-.6 2-1.4 2.3Z" />
      <path d="M6.2 17.5a1.4 1.4 0 0 0 2.6-.5" />
      <path d="M15 10c-.3-2.6.6-5.2 2.6-5.3s2.4 3 1.4 5.6c-.4 1-1 1.6-1.8 1.6Z" />
      <path d="M15.4 13.6a1.4 1.4 0 0 0 2.7.3" />
    </Svg>
  );
}

export function BasecampIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 20 10 8l3 5" />
      <path d="M8 20l5-8 8 8" />
      <path d="M2 20h20" />
      <path d="M17 4v5l3-1.5Z" fill="currentColor" />
    </Svg>
  );
}
