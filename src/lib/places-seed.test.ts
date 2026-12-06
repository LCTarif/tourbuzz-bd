import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Checks the district seed in the migration file before it ever reaches the live database.
const sql = readFileSync(join(process.cwd(), "supabase/migrations/0002_places.sql"), "utf8");
const districtBlock = sql.split("insert into public.districts")[1]?.split("on conflict")[0] ?? "";
const rows = [
  ...districtBlock.matchAll(/\((\d+), (\d), '([a-z-]+)', '((?:[^']|'')+)', '([^']+)'\)/g),
].map((m) => ({ id: Number(m[1]), division: Number(m[2]), slug: m[3], en: m[4], bn: m[5] }));

describe("0002_places seed", () => {
  it("has exactly 64 districts with ids 1..64", () => {
    expect(rows).toHaveLength(64);
    expect(rows.map((r) => r.id)).toEqual(Array.from({ length: 64 }, (_, i) => i + 1));
  });

  it("has unique slugs and Bangla names", () => {
    expect(new Set(rows.map((r) => r.slug)).size).toBe(64);
    expect(new Set(rows.map((r) => r.bn)).size).toBe(64);
    for (const r of rows) expect(r.bn).toMatch(/^[ঀ-৿\s]+$/);
  });

  it("matches the official count per division", () => {
    const count = (d: number) => rows.filter((r) => r.division === d).length;
    // Barishal, Chattogram, Dhaka, Khulna, Mymensingh, Rajshahi, Rangpur, Sylhet
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(count)).toEqual([6, 11, 13, 10, 4, 8, 8, 4]);
  });
});
