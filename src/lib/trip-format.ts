/** Small, pure helpers for showing trips. Dates are "YYYY-MM-DD" strings (no time zone shifts). */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m, d };
}

/** "20 Dec", "20–22 Dec", "30 Dec – 2 Jan", or "Date TBD". */
export function tripDateLabel(start: string | null, end: string | null): string {
  if (!start) return "Date TBD";
  const s = parts(start);
  if (!end || end === start) return `${s.d} ${MONTHS[s.m - 1]}`;
  const e = parts(end);
  if (s.m === e.m && s.y === e.y) return `${s.d}–${e.d} ${MONTHS[s.m - 1]}`;
  return `${s.d} ${MONTHS[s.m - 1]} – ${e.d} ${MONTHS[e.m - 1]}`;
}

/** Number of days, counting both ends ("3 din"); null when dates are missing. */
export function tripDays(start: string | null, end: string | null): number | null {
  if (!start || !end) return null;
  const a = Date.UTC(parts(start).y, parts(start).m - 1, parts(start).d);
  const b = Date.UTC(parts(end).y, parts(end).m - 1, parts(end).d);
  return Math.round((b - a) / 86_400_000) + 1;
}

export function durationLabel(start: string | null, end: string | null): string {
  const days = tripDays(start, end);
  return days ? `${days} din` : "Plan cholche";
}

/** "Rangamati · Khagrachhari", shortened after 3 places. */
export function routeLabel(names: string[]): string {
  if (names.length === 0) return "Destination ekhono thik hoy nai";
  if (names.length <= 3) return names.join(" · ");
  return `${names.slice(0, 3).join(" · ")} +${names.length - 3}`;
}

/** Taka text like "15,000" to paisa; null for empty; NaN for nonsense. */
export function takaToPaisa(value: string): number | null {
  const clean = value.replace(/[,\s৳]/g, "");
  if (clean === "") return null;
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return Number.NaN;
  return Math.round(Number(clean) * 100);
}
