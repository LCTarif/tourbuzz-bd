import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
export const migrationFiles = readdirSync(join(root, "supabase/migrations"))
  .filter((f) => /^\d{4}_.*\.sql$/.test(f))
  .sort();

/** Fresh in-memory Postgres with the Supabase shim and every migration applied. */
export async function freshDb() {
  const db = await PGlite.create({ extensions: { pgcrypto } });
  await db.exec(readFileSync(join(root, "db/supabase-shim.sql"), "utf8"));
  await applyMigrations(db);
  return db;
}

export async function applyMigrations(db: PGlite) {
  for (const file of migrationFiles) {
    await db.exec(readFileSync(join(root, "supabase/migrations", file), "utf8"));
  }
}

/** Creates an auth user (the sign-up trigger then makes the profile). */
export async function addUser(db: PGlite, id: string, email: string, fullName = "") {
  await db.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)", [
    id,
    email,
    { full_name: fullName },
  ]);
  return id;
}

/**
 * Runs fn as a signed-in user (role authenticated) or as anon (userId null),
 * the way PostgREST does, then switches back to the superuser.
 */
export async function as<T>(db: PGlite, userId: string | null, fn: () => Promise<T>): Promise<T> {
  await db.exec(`set role ${userId ? "authenticated" : "anon"}`);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [userId ?? ""]);
  try {
    return await fn();
  } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
  }
}

export const A = "00000000-0000-4000-8000-00000000000a";
export const B = "00000000-0000-4000-8000-00000000000b";
export const C = "00000000-0000-4000-8000-00000000000c";
