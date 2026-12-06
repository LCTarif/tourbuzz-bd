import { describe, expect, it } from "vitest";
import { createTripSchema } from "./trip-schemas";

const base = {
  title: "Sajek weekend",
  startDate: "2026-12-20",
  endDate: "2026-12-22",
  startDistrict: "18",
  destinations: ["17", "14"],
  scene: "hill",
  budget: "15,000",
};

describe("createTripSchema", () => {
  it("accepts a normal trip and converts budget to paisa", () => {
    const r = createTripSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.destinations).toEqual([17, 14]);
      expect(r.data.startDistrict).toBe(18);
      expect(r.data.budget).toBe(1_500_000);
    }
  });

  it("allows no dates and no budget", () => {
    const r = createTripSchema.safeParse({
      ...base,
      startDate: "",
      endDate: "",
      budget: "",
      startDistrict: "",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.startDate).toBeUndefined();
      expect(r.data.budget).toBeNull();
      expect(r.data.startDistrict).toBeUndefined();
    }
  });

  it.each([
    [{ destinations: [] }, "destinations"],
    [{ destinations: ["17", "17"] }, "destinations"],
    [{ destinations: ["65"] }, "destinations"],
    [{ endDate: "2026-12-19" }, "endDate"],
    [{ startDate: "", endDate: "2026-12-19" }, "startDate"],
    [{ budget: "abc" }, "budget"],
    [{ scene: "space" }, "scene"],
    [{ title: "x" }, "title"],
  ])("rejects %j", (patch, field) => {
    const r = createTripSchema.safeParse({ ...base, ...patch });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues.map((i) => String(i.path[0]))).toContain(field);
  });
});
