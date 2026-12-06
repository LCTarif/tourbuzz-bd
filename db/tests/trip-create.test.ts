import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { A, B, addUser, as, freshDb } from "./harness";

let db: PGlite;

const val = async <T>(sql: string, params: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, params)).rows[0]?.v as T;

type MyTrip = {
  title: string;
  scene: string;
  my_role: string;
  members: number;
  start_district: { name_en: string } | null;
  districts: { name_en: string }[];
};

beforeAll(async () => {
  db = await freshDb();
  await addUser(db, A, "a@test.local", "Anika");
  await addUser(db, B, "b@test.local", "Bappi");
});

describe("create_trip (Day 5)", () => {
  it("saves start district, scene and budget", async () => {
    const id = await as(db, A, () =>
      val<string>(
        `select public.create_trip(p_title => 'Sajek', p_start => '2026-12-20', p_end => '2026-12-22',
           p_district_ids => array[17, 14]::smallint[], p_start_district => 18::smallint,
           p_scene => 'tent', p_budget_paisa => 1500000) as v`,
      ),
    );
    const trip = await val<{ scene: string; start_district_id: number }>(
      "select row_to_json(t) as v from (select scene, start_district_id from public.trips where id = $1) t",
      [id],
    );
    expect(trip).toEqual({ scene: "tent", start_district_id: 18 });
    expect(
      await val<string>("select total_paisa::text as v from public.budgets where trip_id = $1", [
        id,
      ]),
    ).toBe("1500000");
  });

  it("rejects a bad scene and trips longer than 60 days", async () => {
    await as(db, A, async () => {
      await expect(
        db.query("select public.create_trip(p_title => 'X trip', p_scene => 'space')"),
      ).rejects.toThrow(/bad_scene/);
      await expect(
        db.query(
          "select public.create_trip(p_title => 'Long', p_start => '2026-01-01', p_end => '2026-04-01')",
        ),
      ).rejects.toThrow(/trip_too_long/);
    });
  });

  it("my_trips lists only my trips, with districts in order", async () => {
    const mine = await as(
      db,
      A,
      async () => (await db.query<MyTrip>("select * from public.my_trips()")).rows,
    );
    expect(mine).toHaveLength(1);
    expect(mine[0].my_role).toBe("owner");
    expect(mine[0].members).toBe(1);
    expect(mine[0].start_district?.name_en).toBe("Dhaka");
    expect(mine[0].districts.map((d) => d.name_en)).toEqual(["Rangamati", "Khagrachhari"]);
    const theirs = await as(
      db,
      B,
      async () => (await db.query("select * from public.my_trips()")).rows,
    );
    expect(theirs).toHaveLength(0);
  });
});
