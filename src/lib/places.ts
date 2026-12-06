import "server-only";
import { createClient as createSupabase } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { supabaseEnv } from "./supabase/env";

export type Division = { id: number; nameEn: string; nameBn: string };
export type District = {
  id: number;
  divisionId: number;
  slug: string;
  nameEn: string;
  nameBn: string;
};
export type Places = { divisions: Division[]; districts: District[] };

/**
 * All 8 divisions and 64 districts. Public data (RLS: public read), so it is fetched without
 * any user's cookie and cached on the server for a day. Admin edits can refresh it with the tag.
 */
export async function getPlaces(): Promise<Places> {
  "use cache";
  cacheLife("days");
  cacheTag("places");

  const { url, key } = supabaseEnv();
  const supabase = createSupabase(url, key, { auth: { persistSession: false } });
  const [div, dis] = await Promise.all([
    supabase.from("divisions").select("id, name_en, name_bn").order("id"),
    supabase.from("districts").select("id, division_id, slug, name_en, name_bn").order("name_en"),
  ]);
  if (div.error || dis.error) throw new Error("Could not load districts");

  return {
    divisions: div.data.map((d) => ({ id: d.id, nameEn: d.name_en, nameBn: d.name_bn })),
    districts: dis.data.map((d) => ({
      id: d.id,
      divisionId: d.division_id,
      slug: d.slug,
      nameEn: d.name_en,
      nameBn: d.name_bn,
    })),
  };
}
