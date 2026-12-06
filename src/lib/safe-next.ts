const ORIGIN = "https://tourbuzz.invalid";

/**
 * Returns a safe same-site path to redirect to after sign-in, or the fallback.
 * Parses the value against a fixed origin (browsers strip tabs/newlines, so prefix
 * checks alone are bypassable: "/%09/evil.com" becomes "//evil.com"). Lesson from MessMate BD.
 */
export function safeNext(value: string | null | undefined, fallback = "/basecamp"): string {
  if (!value || typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  try {
    const url = new URL(value, ORIGIN);
    if (url.origin !== ORIGIN) return fallback;
    const path = url.pathname;
    if (path.startsWith("//") || path.startsWith("/\\")) return fallback;
    return path + url.search + url.hash;
  } catch {
    return fallback;
  }
}
