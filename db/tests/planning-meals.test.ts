import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { A, B, C, addUser, as, freshDb } from "./harness";

let db: PGlite;
let trip: string;
let otherTrip: string;

const val = async <T>(sql: string, params: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, params)).rows[0]?.v as T;
const n = (sql: string, params: unknown[] = []) => val<number>(sql, params);

beforeAll(async () => {
  db = await freshDb();
  await addUser(db, A, "a@test.local", "Anika");
  await addUser(db, B, "b@test.local", "Bappi");
  await addUser(db, C, "c@test.local", "Chaity");
  trip = await as(db, A, () => val<string>("select public.create_trip('Bandarban') as v"));
  const code = await val<string>("select invite_code as v from public.trips where id = $1", [trip]);
  await as(db, B, () => db.query("select public.join_trip_by_code($1)", [code]));
  otherTrip = await as(db, C, () => val<string>("select public.create_trip('Sylhet tea') as v"));
});

describe("confirmation meter", () => {
  it("members set only their own status", async () => {
    await as(db, B, async () => {
      await db.query(
        "insert into public.confirmations (trip_id, user_id, status) values ($1, $2, 'yes')",
        [trip, B],
      );
      await expect(
        db.query(
          "insert into public.confirmations (trip_id, user_id, status) values ($1, $2, 'no')",
          [trip, A],
        ),
      ).rejects.toThrow(/row-level security/);
      await expect(
        db.query("update public.confirmations set advance_paid = true where user_id = $1", [B]),
      ).rejects.toThrow(/permission denied/);
    });
  });

  it("outsiders cannot confirm into a trip", async () => {
    await as(db, C, async () => {
      await expect(
        db.query(
          "insert into public.confirmations (trip_id, user_id, status) values ($1, $2, 'yes')",
          [trip, C],
        ),
      ).rejects.toThrow(/row-level security|foreign key/);
    });
  });

  it("only admins mark the advance as paid", async () => {
    await as(db, B, async () => {
      await expect(
        db.query("select public.set_advance_paid($1, $2, true)", [trip, B]),
      ).rejects.toThrow(/admins_only/);
    });
    await as(db, A, async () => {
      await db.query("select public.set_advance_paid($1, $2, true)", [trip, B]);
      expect(
        await val<boolean>(
          "select advance_paid as v from public.confirmations where user_id = $1",
          [B],
        ),
      ).toBe(true);
    });
  });
});

describe("polls", () => {
  let poll: string;
  let opts: string[];

  it("members create a poll with 2-10 clean options", async () => {
    await as(db, B, async () => {
      await expect(
        db.query("select public.create_poll($1, 'Kothay?', array['Sajek'])", [trip]),
      ).rejects.toThrow(/need_2_to_10_options/);
      poll = await val<string>(
        "select public.create_poll($1, 'Kothay jabo?', array['Nilgiri', ' Nafakhum ', 'Nilgiri']) as v",
        [trip],
      );
      opts = (
        await db.query<{ id: string }>(
          "select id from public.poll_options where poll_id = $1 order by position",
          [poll],
        )
      ).rows.map((r) => r.id);
      expect(opts).toHaveLength(2);
    });
  });

  it("single-choice polls take one vote; re-voting replaces it", async () => {
    await as(db, A, async () => {
      await expect(
        db.query("select public.vote_poll($1, $2::uuid[])", [poll, opts]),
      ).rejects.toThrow(/one_choice_only/);
      await db.query("select public.vote_poll($1, $2::uuid[])", [poll, [opts[0]]]);
      await db.query("select public.vote_poll($1, $2::uuid[])", [poll, [opts[1]]]);
      expect(
        await n("select count(*)::int as v from public.poll_votes where user_id = $1", [A]),
      ).toBe(1);
    });
  });

  it("outsiders cannot see or vote", async () => {
    await as(db, C, async () => {
      expect(await n("select count(*)::int as v from public.polls")).toBe(0);
      await expect(
        db.query("select public.vote_poll($1, $2::uuid[])", [poll, [opts[0]]]),
      ).rejects.toThrow(/poll_not_found/);
      await expect(
        db.query("select public.create_poll($1, 'Hack?', array['a','b'])", [trip]),
      ).rejects.toThrow(/not_a_member/);
    });
  });

  it("an option from another poll is refused", async () => {
    const foreign = await as(db, C, async () => {
      const p = await val<string>(
        "select public.create_poll($1, 'Cha?', array['Malnicherra','Lakkatura']) as v",
        [otherTrip],
      );
      return val<string>("select id as v from public.poll_options where poll_id = $1 limit 1", [p]);
    });
    await as(db, A, async () => {
      await expect(
        db.query("select public.vote_poll($1, $2::uuid[])", [poll, [foreign]]),
      ).rejects.toThrow(/bad_option/);
    });
  });
});

describe("itinerary + packing", () => {
  it("members add and tick items; outsiders cannot touch them", async () => {
    let item = "";
    await as(db, B, async () => {
      item = await val<string>(
        "insert into public.itinerary_items (trip_id, day_no, title) values ($1, 1, 'Chander Gari theke Nilgiri') returning id as v",
        [trip],
      );
      expect(
        await val<string>("select created_by as v from public.itinerary_items where id = $1", [
          item,
        ]),
      ).toBe(B);
    });
    await as(db, A, async () => {
      expect(
        (await db.query("update public.itinerary_items set done = true where id = $1", [item]))
          .affectedRows,
      ).toBe(1);
    });
    await as(db, C, async () => {
      expect(
        (await db.query("update public.itinerary_items set done = false where id = $1", [item]))
          .affectedRows,
      ).toBe(0);
      await expect(
        db.query(
          "insert into public.itinerary_items (trip_id, day_no, title) values ($1, 1, 'spam')",
          [trip],
        ),
      ).rejects.toThrow(/row-level security/);
    });
  });

  it("packing items can only be assigned to members of that trip", async () => {
    await as(db, A, async () => {
      await db.query(
        "insert into public.packing_items (trip_id, label, assigned_to) values ($1, 'Power bank', $2)",
        [trip, B],
      );
      await expect(
        db.query(
          "insert into public.packing_items (trip_id, label, assigned_to) values ($1, 'Tent', $2)",
          [trip, C],
        ),
      ).rejects.toThrow(/foreign key/);
    });
  });
});

describe("meals + dietary", () => {
  it("admins make slots, members suggest and vote once per slot", async () => {
    let slot = "";
    await as(db, B, async () => {
      await expect(
        db.query("insert into public.meal_slots (trip_id, day_no, kind) values ($1, 1, 'lunch')", [
          trip,
        ]),
      ).rejects.toThrow(/row-level security/);
    });
    await as(db, A, async () => {
      slot = await val<string>(
        "insert into public.meal_slots (trip_id, day_no, kind) values ($1, 1, 'lunch') returning id as v",
        [trip],
      );
    });
    await as(db, B, async () => {
      const o1 = await val<string>(
        "insert into public.meal_options (slot_id, trip_id, label) values ($1, $2, 'Bamboo chicken') returning id as v",
        [slot, trip],
      );
      await db.query(
        "insert into public.meal_votes (slot_id, option_id, trip_id) values ($1, $2, $3)",
        [slot, o1, trip],
      );
      await expect(
        db.query(
          "insert into public.meal_votes (slot_id, option_id, trip_id) values ($1, $2, $3)",
          [slot, o1, trip],
        ),
      ).rejects.toThrow(/duplicate key/);
    });
  });

  it("dietary notes: trip mates can read, strangers cannot", async () => {
    await as(db, B, () =>
      db.query(
        "insert into public.dietary_preferences (tags, note) values (array['no beef'], 'chingri allergy')",
      ),
    );
    await as(db, A, async () => {
      expect(
        await n("select count(*)::int as v from public.dietary_preferences where user_id = $1", [
          B,
        ]),
      ).toBe(1);
    });
    await as(db, C, async () => {
      expect(
        await n("select count(*)::int as v from public.dietary_preferences where user_id = $1", [
          B,
        ]),
      ).toBe(0);
    });
  });
});
