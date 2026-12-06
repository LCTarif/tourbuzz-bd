import { describe, expect, it } from "vitest";
import { durationLabel, routeLabel, takaToPaisa, tripDateLabel, tripDays } from "./trip-format";

describe("trip format", () => {
  it("labels dates without time-zone surprises", () => {
    expect(tripDateLabel(null, null)).toBe("Date TBD");
    expect(tripDateLabel("2026-12-20", null)).toBe("20 Dec");
    expect(tripDateLabel("2026-12-20", "2026-12-22")).toBe("20–22 Dec");
    expect(tripDateLabel("2026-12-30", "2027-01-02")).toBe("30 Dec – 2 Jan");
  });

  it("counts days including both ends", () => {
    expect(tripDays("2026-12-20", "2026-12-22")).toBe(3);
    expect(tripDays("2026-12-31", "2027-01-01")).toBe(2);
    expect(durationLabel(null, null)).toBe("Plan cholche");
    expect(durationLabel("2026-12-20", "2026-12-20")).toBe("1 din");
  });

  it("shortens long routes", () => {
    expect(routeLabel([])).toMatch(/thik hoy nai/);
    expect(routeLabel(["A", "B", "C", "D", "E"])).toBe("A · B · C +2");
  });

  it("turns taka text into paisa", () => {
    expect(takaToPaisa("")).toBeNull();
    expect(takaToPaisa("৳ 15,000")).toBe(1_500_000);
    expect(takaToPaisa("99.5")).toBe(9950);
    expect(takaToPaisa("12abc")).toBeNaN();
    expect(takaToPaisa("-5")).toBeNaN();
  });
});
