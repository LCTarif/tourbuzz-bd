import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { A, B, C, addUser, as, freshDb } from "./harness";

let db: PGlite;
let trip: string;

const val = async <T>(sql: string, params: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, params)).rows[0]?.v as T;

beforeAll(async () => {
  db = await freshDb();
  await addUser(db, A, "a@test.local", "Anika");
  await addUser(db, B, "b@test.local", "Bappi");
  await addUser(db, C, "c@test.local", "Chaity (admin)");
  trip = await as(db, A, () =>
    val<string>("select public.create_trip('Sundarban', null, null, array[31]::smallint[]) as v"),
  );
  // Admins are added only from the SQL Editor (superuser here).
  await db.query("insert into public.app_admins (user_id) values ($1)", [C]);
});

describe("scratch map", () => {
  it("you mark your own districts; others cannot see them", async () => {
    await as(db, A, async () => {
      await db.query(
        "insert into public.visited_districts (district_id, trip_id) values (31, $1)",
        [trip],
      );
    });
    await as(db, B, async () => {
      expect(await val<number>("select count(*)::int as v from public.visited_districts")).toBe(0);
      await expect(
        db.query("insert into public.visited_districts (district_id, trip_id) values (31, $1)", [
          trip,
        ]),
      ).rejects.toThrow(/row-level security/);
    });
  });
});

describe("Ranger Station admin", () => {
  it("nobody can make themself admin", async () => {
    await as(db, A, async () => {
      await expect(
        db.query("insert into public.app_admins (user_id) values ($1)", [A]),
      ).rejects.toThrow(/permission denied/);
      await expect(db.query("select * from public.app_admins")).rejects.toThrow(
        /permission denied/,
      );
      expect(await val<boolean>("select public.am_i_admin() as v")).toBe(false);
    });
  });

  it("non-admins get no overview and cannot edit districts", async () => {
    await as(db, A, async () => {
      await expect(db.query("select public.admin_overview()")).rejects.toThrow(/admins_only/);
      await expect(
        db.query("select public.admin_update_district(1::smallint, 'X', 'Y')"),
      ).rejects.toThrow(/admins_only/);
    });
  });

  it("admin overview is numbers only", async () => {
    const o = await as(db, C, () =>
      val<Record<string, unknown>>("select public.admin_overview() as v"),
    );
    expect(o.travellers).toBe(3);
    expect(o.trips).toBe(1);
    const text = JSON.stringify(o);
    for (const secret of ["Anika", "Sundarban", "a@test.local"]) expect(text).not.toContain(secret);
  });

  it("admins still cannot read anyone's private trip data", async () => {
    await as(db, C, async () => {
      expect(await val<boolean>("select public.am_i_admin() as v")).toBe(true);
      for (const t of [
        "trips",
        "trip_members",
        "expenses",
        "safe_checkins",
        "visited_districts",
        "emergency_cards",
      ]) {
        expect(await val<number>(`select count(*)::int as v from public.${t}`)).toBe(0);
      }
    });
  });

  it("a district edit by an admin is logged with old and new names", async () => {
    await as(db, C, async () => {
      await db.query(
        "select public.admin_update_district(31::smallint, 'Bagerhat', 'বাগেরহাট জেলা')",
      );
      const log = await val<{ new: { name_bn: string } }>(
        "select detail as v from public.admin_actions limit 1",
      );
      expect(log.new.name_bn).toBe("বাগেরহাট জেলা");
    });
    await as(db, A, async () => {
      expect(await val<number>("select count(*)::int as v from public.admin_actions")).toBe(0);
    });
  });
});
