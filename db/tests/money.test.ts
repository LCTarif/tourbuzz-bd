import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { A, B, C, addUser, as, freshDb } from "./harness";

let db: PGlite;
let trip: string;
const D = "00000000-0000-4000-8000-00000000000d";

const val = async <T>(sql: string, params: unknown[] = []) =>
  (await db.query<{ v: T }>(sql, params)).rows[0]?.v as T;

type Bal = { user_id: string; net_paisa: string | number };
async function balances(user: string) {
  const rows = await as(
    db,
    user,
    async () =>
      (await db.query<Bal>("select user_id, net_paisa from public.trip_balances($1)", [trip])).rows,
  );
  return Object.fromEntries(rows.map((r) => [r.user_id, Number(r.net_paisa)]));
}

beforeAll(async () => {
  db = await freshDb();
  await addUser(db, A, "a@test.local", "Anika");
  await addUser(db, B, "b@test.local", "Bappi");
  await addUser(db, C, "c@test.local", "Chaity");
  await addUser(db, D, "d@test.local", "Dipu");
  trip = await as(db, A, () => val<string>("select public.create_trip('Cox''s Bazar') as v"));
  const code = await val<string>("select invite_code as v from public.trips where id = $1", [trip]);
  await as(db, B, () => db.query("select public.join_trip_by_code($1)", [code]));
  await as(db, C, () => db.query("select public.join_trip_by_code($1)", [code]));
});

describe("expenses", () => {
  it("equal split of 1000 paisa between 3 adds up exactly (334 + 333 + 333)", async () => {
    const id = await as(db, B, () =>
      val<string>("select public.add_expense($1, $2, 1000, $3::uuid[]) as v", [trip, A, [A, B, C]]),
    );
    const shares = (
      await db.query<{ share_paisa: string }>(
        "select share_paisa from public.expense_splits where expense_id = $1 order by share_paisa desc",
        [id],
      )
    ).rows.map((r) => Number(r.share_paisa));
    expect(shares).toEqual([334, 333, 333]);
  });

  it("exact shares must add up to the amount", async () => {
    await as(db, A, async () => {
      await expect(
        db.query(
          "select public.add_expense($1, $2, 500, $3::uuid[], 'exact', array[200, 200]::bigint[])",
          [trip, A, [A, B]],
        ),
      ).rejects.toThrow(/shares_must_add_up/);
      await db.query(
        "select public.add_expense($1, $2, 500, $3::uuid[], 'exact', array[300, 200]::bigint[], 'food', 'Poushi lunch')",
        [trip, B, [A, B]],
      );
    });
  });

  it("only members can be payer or in the split; outsiders cannot add", async () => {
    await as(db, A, async () => {
      await expect(
        db.query("select public.add_expense($1, $2, 100, $3::uuid[])", [trip, D, [A]]),
      ).rejects.toThrow(/people_must_be_members/);
      await expect(
        db.query("select public.add_expense($1, $2, 100, $3::uuid[])", [trip, A, [A, A]]),
      ).rejects.toThrow(/bad_people/);
    });
    await as(db, D, async () => {
      await expect(
        db.query("select public.add_expense($1, $2, 100, $3::uuid[])", [trip, D, [D]]),
      ).rejects.toThrow(/not_a_member/);
      expect(await val<number>("select count(*)::int as v from public.expenses")).toBe(0);
    });
  });

  it("nobody can insert, edit or delete ledger rows directly", async () => {
    await as(db, A, async () => {
      await expect(
        db.query(
          "insert into public.expenses (trip_id, paid_by, amount_paisa) values ($1, $2, 1)",
          [trip, A],
        ),
      ).rejects.toThrow(/permission denied/);
      await expect(db.query("update public.expenses set amount_paisa = 1")).rejects.toThrow(
        /permission denied/,
      );
      await expect(db.query("delete from public.expense_splits")).rejects.toThrow(
        /permission denied/,
      );
    });
    // Even the database owner cannot quietly edit history.
    await expect(db.query("update public.expenses set amount_paisa = 1")).rejects.toThrow(
      /ledger_is_append_only/,
    );
  });

  it("balances: A paid 1000 (split 3), B paid 500 (A 300, B 200)", async () => {
    // A: +1000 - 334 - 300 = 366 ; B: +500 - 333 - 200 = -33 ; C: -333
    expect(await balances(A)).toEqual({ [A]: 366, [B]: -33, [C]: -333 });
  });

  it("reversing an expense removes it from balances, once, by creator or admin only", async () => {
    const id = await as(db, C, () =>
      val<string>("select public.add_expense($1, $2, 900, $3::uuid[]) as v", [trip, C, [A, B, C]]),
    );
    await as(db, B, async () => {
      await expect(db.query("select public.reverse_expense($1)", [id])).rejects.toThrow(
        /creator_or_admin_only/,
      );
    });
    await as(db, C, async () => {
      await db.query("select public.reverse_expense($1, 'bhul entry')", [id]);
      await expect(db.query("select public.reverse_expense($1)", [id])).rejects.toThrow(
        /already_reversed/,
      );
    });
    expect(await balances(A)).toEqual({ [A]: 366, [B]: -33, [C]: -333 });
  });
});

describe("settle-up", () => {
  it("C pays A back 333 by bKash and is square", async () => {
    await as(db, C, () =>
      db.query("select public.record_settlement($1, $2, $3, 333, 'bkash')", [trip, C, A]),
    );
    expect(await balances(B)).toEqual({ [A]: 33, [B]: -33, [C]: 0 });
  });

  it("a member cannot record a payment between two other people", async () => {
    await as(db, B, async () => {
      await expect(
        db.query("select public.record_settlement($1, $2, $3, 10)", [trip, C, A]),
      ).rejects.toThrow(/payer_receiver_or_admin_only/);
    });
  });
});

describe("chanda pool", () => {
  it("treasurer (admin) only; the pool never goes below zero", async () => {
    await as(db, B, async () => {
      await expect(
        db.query("select public.add_fund_tx($1, 'deposit', 5000, $2)", [trip, B]),
      ).rejects.toThrow(/admins_only/);
    });
    await as(db, A, async () => {
      await db.query("select public.add_fund_tx($1, 'deposit', 5000, $2)", [trip, B]);
      await db.query("select public.add_fund_tx($1, 'spend', 3000, null, 'Chander gari')", [trip]);
      await expect(
        db.query("select public.add_fund_tx($1, 'spend', 2500)", [trip]),
      ).rejects.toThrow(/pool_too_low/);
      await expect(
        db.query("select public.add_fund_tx($1, 'refund', 100)", [trip]),
      ).rejects.toThrow(/spend_has_no_person/);
    });
  });
});

describe("budget + cleanup", () => {
  it("admins set the budget, members only read it", async () => {
    await as(db, A, () =>
      db.query("insert into public.budgets (trip_id, total_paisa) values ($1, 2000000)", [trip]),
    );
    await as(db, B, async () => {
      expect(
        (await db.query("update public.budgets set total_paisa = 1 where trip_id = $1", [trip]))
          .affectedRows,
      ).toBe(0);
      expect(await val<string>("select total_paisa::text as v from public.budgets")).toBe(
        "2000000",
      );
    });
  });

  it("outsiders see no money at all", async () => {
    await as(db, D, async () => {
      for (const t of [
        "expenses",
        "expense_splits",
        "settlements",
        "fund_transactions",
        "budgets",
      ]) {
        expect(await val<number>(`select count(*)::int as v from public.${t}`)).toBe(0);
      }
      await expect(db.query("select * from public.trip_balances($1)", [trip])).rejects.toThrow(
        /not_a_member/,
      );
    });
  });

  it("deleting the whole trip still removes its ledger", async () => {
    await as(db, A, async () => {
      expect((await db.query("delete from public.trips where id = $1", [trip])).affectedRows).toBe(
        1,
      );
    });
    expect(await val<number>("select count(*)::int as v from public.expenses")).toBe(0);
  });
});
