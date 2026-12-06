import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps normal in-app paths", () => {
    expect(safeNext("/basecamp")).toBe("/basecamp");
    expect(safeNext("/trips/abc?tab=money")).toBe("/trips/abc?tab=money");
    expect(safeNext("/join/X7K2#top")).toBe("/join/X7K2#top");
  });

  it("falls back for empty or non-path values", () => {
    expect(safeNext(null)).toBe("/basecamp");
    expect(safeNext("")).toBe("/basecamp");
    expect(safeNext("basecamp")).toBe("/basecamp");
    expect(safeNext("https://evil.com")).toBe("/basecamp");
    expect(safeNext("javascript:alert(1)")).toBe("/basecamp");
  });

  it.each([
    "//evil.com",
    "/\\evil.com",
    "/%09/evil.com",
    "/\t/evil.com",
    "/\n/evil.com",
    "/..//evil.com",
    "/.//evil.com",
    "\\\\evil.com",
    "/\\/evil.com",
    "//evil.com/basecamp",
    "/%2F/evil.com",
    "///evil.com",
    "/ /evil.com",
  ])("blocks open-redirect bypass %j", (value) => {
    const result = safeNext(value);
    expect(new URL(result, "https://tourbuzz.app").origin).toBe("https://tourbuzz.app");
  });

  it("uses the given fallback", () => {
    expect(safeNext("//evil.com", "/login")).toBe("/login");
  });
});
