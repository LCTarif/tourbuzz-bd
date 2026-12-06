import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { A, B, C, addUser, as, freshDb } from "./harness";

let db: PGlite;
let trip: string;
let guardian: string;
let token: string;

const val = async <T>(sql: string, params: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, params)).rows[0]?.v as T;
type View = Record<string, unknown> & { ok: boolean; reason?: string; status?: string };
const view = (t: string, user: string | null = null) =>
  as(db, user, () => val<View>("select public.get_guardian_view($1) as v", [t]));

beforeAll(async () => {
  db = await freshDb();
  await addUser(db, A, "a@test.local", "Anika Rahman");
  await addUser(db, B, "b@test.local", "Bappi");
  await addUser(db, C, "c@test.local", "Chaity");
  trip = await as(db, A, () =>
    val<string>(
      "select public.create_trip('Sreemangal', '2026-12-24', '2026-12-26', array[62]::smallint[]) as v",
    ),
  );
  const code = await val<string>("select invite_code as v from public.trips where id = $1", [trip]);
  await as(db, B, () => db.query("select public.join_trip_by_code($1)", [code]));
});

describe("journey", () => {
  it("members add transport legs and tickets; tickets only for members", async () => {
    await as(db, B, async () => {
      const leg = await val<string>(
        "insert into public.trip_transport_legs (trip_id, mode, from_place, to_place, is_last_ride) values ($1, 'train', 'Kamalapur', 'Sreemangal', true) returning id as v",
        [trip],
      );
      await db.query(
        "insert into public.trip_tickets (leg_id, trip_id, user_id, seat, status) values ($1, $2, $3, 'KA-12', 'booked')",
        [leg, trip, A],
      );
      await expect(
        db.query("insert into public.trip_tickets (leg_id, trip_id, user_id) values ($1, $2, $3)", [
          leg,
          trip,
          C,
        ]),
      ).rejects.toThrow(/foreign key/);
    });
    await as(db, C, async () => {
      expect(await val<number>("select count(*)::int as v from public.trip_transport_legs")).toBe(
        0,
      );
      expect(await val<number>("select count(*)::int as v from public.trip_tickets")).toBe(0);
    });
  });

  it("weather cache is read-only for the app", async () => {
    await as(db, A, async () => {
      await expect(
        db.query(
          "insert into public.weather_cache (district_id, day, payload) values (62, current_date, '{}')",
        ),
      ).rejects.toThrow(/permission denied/);
    });
  });
});

describe("guardians and emergency card are private", () => {
  it("only the traveller sees their guardians and card", async () => {
    await as(db, A, async () => {
      guardian = await val<string>(
        "insert into public.guardians (name, relation) values ('Ammu', 'ma') returning id as v",
      );
      await db.query(
        "insert into public.emergency_cards (blood_group, allergies, contact_name, contact_phone) values ('B+', 'Penicillin', 'Abbu', '+8801700000000')",
      );
    });
    await as(db, B, async () => {
      expect(await val<number>("select count(*)::int as v from public.guardians")).toBe(0);
      expect(await val<number>("select count(*)::int as v from public.emergency_cards")).toBe(0);
    });
  });

  it("you cannot make a link with someone else's guardian", async () => {
    await as(db, B, async () => {
      await expect(
        db.query("select public.create_guardian_link($1, $2)", [trip, guardian]),
      ).rejects.toThrow(/guardian_not_found/);
    });
  });
});

describe("guardian link", () => {
  it("returns a 43-char token once and stores only its hash", async () => {
    token = await as(db, A, () =>
      val<string>("select public.create_guardian_link($1, $2, 'basic', true) as v", [
        trip,
        guardian,
      ]),
    );
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const stored = await val<string>(
      "select encode(token_hash, 'escape') as v from public.guardian_links",
    );
    expect(stored).not.toContain(token);
  });

  it("anon can open it; basic level shows first name and status only", async () => {
    await as(db, B, () =>
      db.query(
        "insert into public.safe_checkins (trip_id, status, place) values ($1, 'safe', 'Lawachara')",
        [trip],
      ),
    );
    await as(db, A, () =>
      db.query(
        "insert into public.safe_checkins (trip_id, status, place, note) values ($1, 'safe', 'Tea resort', 'pouchhe gechi')",
        [trip],
      ),
    );
    const v = await view(token);
    expect(v.ok).toBe(true);
    expect(v.traveller).toBe("Anika");
    expect(v.status).toBe("safe");
    expect(v).not.toHaveProperty("last_place");
    expect(v).not.toHaveProperty("itinerary");
    expect(JSON.stringify(v)).not.toContain("Lawachara"); // B's check-in never leaks
    expect((v.emergency_card as Record<string, string>).blood_group).toBe("B+");
  });

  it("bad or unknown tokens say not_found without errors", async () => {
    expect((await view("short")).reason).toBe("not_found");
    expect((await view("x".repeat(43))).reason).toBe("not_found");
  });

  it("an open SOS shows as status sos", async () => {
    await as(db, A, () =>
      db.query("insert into public.sos_alerts (trip_id, message) values ($1, 'Pa mochke gese')", [
        trip,
      ]),
    );
    const v = await view(token);
    expect(v.status).toBe("sos");
    expect(v).not.toHaveProperty("sos_message"); // message is for the full level only
    await as(db, A, () =>
      db.query("update public.sos_alerts set resolved_at = now() where trip_id = $1", [trip]),
    );
  });

  it("a passed deadline with no check-in since shows overdue", async () => {
    await as(db, A, () =>
      db.query(
        "insert into public.checkin_deadlines (trip_id, due_at) values ($1, now() - interval '1 minute')",
        [trip],
      ),
    );
    expect((await view(token)).status).toBe("overdue");
  });

  it("revoked links stop working", async () => {
    const t2 = await as(db, A, () =>
      val<string>("select public.create_guardian_link($1, $2, 'full') as v", [trip, guardian]),
    );
    expect((await view(t2)).ok).toBe(true);
    await as(db, A, () =>
      db.query("update public.guardian_links set revoked_at = now() where share_level = 'full'"),
    );
    expect((await view(t2)).reason).toBe("revoked");
  });

  it("home check-in only via mark_home, which closes the links", async () => {
    await as(db, A, async () => {
      await expect(
        db.query("insert into public.safe_checkins (trip_id, status) values ($1, 'home')", [trip]),
      ).rejects.toThrow(/row-level security/);
      await db.query("select public.mark_home($1)", [trip]);
    });
    const v = await view(token);
    expect(v).toEqual({ ok: false, reason: "expired", reached_home: true });
  });

  it("rate limit: one link cannot be hammered", async () => {
    const t3 = await as(db, A, () =>
      val<string>("select public.create_guardian_link($1, $2) as v", [trip, guardian]),
    );
    let last: View = { ok: true };
    for (let i = 0; i < 61; i++) last = await view(t3);
    expect(last.reason).toBe("slow_down");
  });

  it("the app can never read the rate-limit table", async () => {
    await as(db, A, async () => {
      await expect(db.query("select * from public.guardian_rate_limits")).rejects.toThrow(
        /permission denied/,
      );
    });
  });
});
