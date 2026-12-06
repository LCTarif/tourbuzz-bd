"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Wallet } from "lucide-react";
import { BasecampIcon, ShieldHeartIcon, TicketIcon } from "./icons";
import { cn } from "@/lib/utils";

export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

export const DEFAULT_NAV: NavItem[] = [
  { href: "/basecamp", label: "Basecamp", icon: BasecampIcon },
  { href: "/plan", label: "Plan", icon: CalendarDays },
  { href: "/money", label: "Hisab", icon: Wallet },
  { href: "/journey", label: "Journey", icon: TicketIcon },
  { href: "/safety", label: "Safety", icon: ShieldHeartIcon },
];

/**
 * Bottom navigation for phones. The active tab gets a compass needle that points up at it.
 * Wrap in <Suspense> in layouts that sit above dynamic routes (usePathname + cacheComponents).
 */
export function CompassNav({
  items = DEFAULT_NAV,
  className,
}: {
  items?: NavItem[];
  className?: string;
}) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className={cn(
        "paper-grain border-t-[1.5px] border-line-strong bg-surface pb-[env(safe-area-inset-bottom)]",
        className,
      )}
    >
      <ul className="mx-auto flex max-w-lg">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-14 flex-col items-center justify-center gap-0.5 pt-2 text-[11px] font-semibold",
                  active ? "text-text" : "text-muted",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-0 h-2.5 w-3 transition-transform duration-300",
                    active ? "scale-100" : "scale-0",
                  )}
                  style={{
                    clipPath: "polygon(50% 100%, 0 0, 100% 0)",
                    background: "var(--sunrise-500)",
                  }}
                />
                <Icon className="h-[22px] w-[22px]" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
