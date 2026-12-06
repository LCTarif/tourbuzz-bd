import { describe, expect, it } from "vitest";
import { firstErrors, newPasswordSchema, signInSchema, signUpSchema } from "./auth-schemas";

describe("auth schemas", () => {
  it("normalises email to trimmed lower case", () => {
    const r = signInSchema.safeParse({ email: "  Rafi@Gmail.COM ", password: "x" });
    expect(r.success && r.data.email).toBe("rafi@gmail.com");
  });

  it("rejects a bad email with a Banglish message", () => {
    const r = signInSchema.safeParse({ email: "rafi@", password: "x" });
    expect(r.success).toBe(false);
    if (!r.success) expect(firstErrors(r.error)?.email).toMatch(/Email/);
  });

  it("requires 8+ character passwords and a name on sign-up", () => {
    const r = signUpSchema.safeParse({ fullName: " ", email: "a@b.co", password: "short" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const e = firstErrors(r.error);
      expect(e?.fullName).toBeTruthy();
      expect(e?.password).toBeTruthy();
    }
  });

  it("caps passwords at 72 characters", () => {
    const r = signUpSchema.safeParse({
      fullName: "Rafi",
      email: "a@b.co",
      password: "a".repeat(73),
    });
    expect(r.success).toBe(false);
  });

  it("checks that both new passwords match", () => {
    const bad = newPasswordSchema.safeParse({ password: "longenough1", confirm: "longenough2" });
    expect(bad.success).toBe(false);
    if (!bad.success) expect(firstErrors(bad.error)?.confirm).toBe("Duita password mile nai.");
    expect(
      newPasswordSchema.safeParse({ password: "longenough1", confirm: "longenough1" }).success,
    ).toBe(true);
  });
});
