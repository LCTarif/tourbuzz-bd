import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge class names; later Tailwind classes win over earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a whole-taka amount as "৳1,250". */
export function formatTaka(amount: number) {
  return `৳${Math.round(amount).toLocaleString("en-IN")}`;
}
