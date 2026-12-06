import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { A, B, C, addUser, applyMigrations, as, freshDb } from "./harness";

let db: PGlite;
let tripId: string;
let code: string;

const one = async <T>(sql: string, params: unknown[] = []) =>
  (await db.query<T>(sql, params)).rows[0];
const count = async (sql: string, params: unknown[] = []) =>
  Number((await one<{ n: number }>(sql, params))?.n ?? 0);

beforeAll(async () => {
  db = await freshDb();
  await addUser(db, A, "a@test.local", "Anika");
  await addUser(db, B, "b@test.local", "Bappi");
  await addUser(db, C, "c@test.local", "");
});

describe("migrations", () => {
  it("re-run cleanly (idempotent)", async () => {
    await expect(applyMigrations(db)).resolves.toBeUndefined();
  });

  it("seed 8 divisions and 64 districts", async () => {
    expect(await count("select count(*)::int as n from public.divisions")).toBe(8);
    expect(await count("select count(*)::int as n from public.districts")).toBe(64);
  });

  it("make a profile on sign-up, falling back to the e-mail name", async () => {
    expect(
      (await one<{ full_name: string }>("select full_name from public.profiles where id = $1", [A]))
        ?.full_name,
    ).toBe("Anika");
    expect(
      (await one<{ full_name: string }>("select full_name from public.profiles where id = $1", [C]))
        ?.full_name,
    ).toBe("c");
  });
});

describe("public places", () => {
  it("anon can read districts", async () => {
    await as(db, null, async () => {
      expect(await count("select count(*)::int as n from public.districts")).toBe(64);
    });
  });

  it("nobody can change districts from the app", async () => {
    await as(db, A, async () => {
      await expect(
        db.query("update public.districts set name_en = 'X' where id = 1"),
      ).rejects.toThrow(/permission denied/);
    });
  });
});

describe("trips", () => {
  it("create_trip makes the caller owner, with districts and a clean invite code", async () => {
    await as(db, A, async () => {
      const row = await one<{ id: string }>(
        "select public.create_trip('Sajek weekend', '2026-12-20', '2026-12-22', array[14,17]::smallint[], 3::smallint) as id",
      );
      tripId = row!.id;
      const trip = await one<{ invite_code: string; owner_id: string }>(
        "select invite_code, owner_id from public.trips where id = $1",
        [tripId],
      );
      code = trip!.invite_code;
      expect(code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
      expect(trip!.owner_id).toBe(A);
      expect(
        await count("select count(*)::int as n from public.trip_districts where trip_id = $1", [
          tripId,
        ]),
      ).toBe(2);
      expect(
        (
          await one<{ role: string }>("select role from public.trip_members where trip_id = $1", [
            tripId,
          ])
        )?.role,
      ).toBe("owner");
    });
  });

  it("rejects bad input", async () => {
    await as(db, A, async () => {
      await expect(db.query("select public.create_trip('x')")).rejects.toThrow(/bad_title/);
      await expect(
        db.query("select public.create_trip('Trip', '2026-12-22', '2026-12-20')"),
      ).rejects.toThrow(/bad_dates/);
    });
  });

  it("anon cannot create or read trips", async () => {
    await as(db, null, async () => {
      await expect(db.query("select public.create_trip('Hack trip')")).rejects.toThrow(
        /permission denied/,
      );
      await expect(db.query("select * from public.trips")).rejects.toThrow(/permission denied/);
    });
  });

  it("an outsider sees nothing: not the trip, members, districts or the owner's profile", async () => {
    await as(db, B, async () => {
      expect(await count("select count(*)::int as n from public.trips")).toBe(0);
      expect(await count("select count(*)::int as n from public.trip_members")).toBe(0);
      expect(await count("select count(*)::int as n from public.trip_districts")).toBe(0);
      expect(await count("select count(*)::int as n from public.profiles where id = $1", [A])).toBe(
        0,
      );
    });
  });

  it("an outsider cannot add themself to trip_members directly", async () => {
    await as(db, B, async () => {
      await expect(
        db.query("insert into public.trip_members (trip_id, user_id) values ($1, $2)", [tripId, B]),
      ).rejects.toThrow(/permission denied/);
    });
  });

  it("a wrong code is refused", async () => {
    await as(db, B, async () => {
      await expect(db.query("select public.join_trip_by_code('ZZZZZZ')")).rejects.toThrow(
        /code_not_found/,
      );
    });
  });

  it("joining by code (any case, spaces) lets the member see the trip and trip mates", async () => {
    await as(db, B, async () => {
      const joined = await one<{ id: string }>("select public.join_trip_by_code($1) as id", [
        ` ${code.toLowerCase()} `,
      ]);
      expect(joined!.id).toBe(tripId);
      expect(await count("select count(*)::int as n from public.trips")).toBe(1);
      expect(
        await count("select count(*)::int as n from public.trip_members where trip_id = $1", [
          tripId,
        ]),
      ).toBe(2);
      expect(await count("select count(*)::int as n from public.profiles where id = $1", [A])).toBe(
        1,
      );
    });
    await as(db, C, async () => {
      expect(await count("select count(*)::int as n from public.trips")).toBe(0);
      expect(
        await count("select count(*)::int as n from public.profiles where id in ($1, $2)", [A, B]),
      ).toBe(0);
    });
  });

  it("a plain member cannot edit or delete the trip; the owner can edit", async () => {
    await as(db, B, async () => {
      const upd = await db.query("update public.trips set title = 'Hijacked' where id = $1", [
        tripId,
      ]);
      expect(upd.affectedRows).toBe(0);
      const del = await db.query("delete from public.trips where id = $1", [tripId]);
      expect(del.affectedRows).toBe(0);
    });
    await as(db, A, async () => {
      const upd = await db.query(
        "update public.trips set title = 'Sajek long weekend' where id = $1",
        [tripId],
      );
      expect(upd.affectedRows).toBe(1);
      await expect(
        db.query("update public.trips set invite_code = 'AAAAAA' where id = $1", [tripId]),
      ).rejects.toThrow(/permission denied/);
    });
  });

  it("profiles: you can edit only your own, and only safe columns", async () => {
    await as(db, B, async () => {
      expect(
        (await db.query("update public.profiles set full_name = 'X' where id = $1", [A]))
          .affectedRows,
      ).toBe(0);
      expect(
        (await db.query("update public.profiles set full_name = 'Bappi R' where id = $1", [B]))
          .affectedRows,
      ).toBe(1);
      await expect(
        db.query("update public.profiles set id = $1 where id = $2", [C, B]),
      ).rejects.toThrow(/permission denied/);
    });
  });

  it("a removed member cannot rejoin with the code", async () => {
    await db.query(
      "update public.trip_members set status = 'removed' where trip_id = $1 and user_id = $2",
      [tripId, B],
    );
    await as(db, B, async () => {
      expect(await count("select count(*)::int as n from public.trips")).toBe(0);
      await expect(db.query("select public.join_trip_by_code($1)", [code])).rejects.toThrow(
        /removed_from_trip/,
      );
    });
  });
});
