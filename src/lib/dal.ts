import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "./supabase/server";

/** The signed-in person, narrowed to what pages need. Never the raw session. */
export type Viewer = {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  homeDistrict: { nameEn: string; nameBn: string } | null;
};

/**
 * Data Access Layer entry point: verifies the session (JWT checked by getClaims)
 * and reads the viewer's own profile row (RLS: "profiles: read own").
 * Cached per request, so many components can call it.
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const email = typeof claims.email === "string" ? claims.email : "";
  // Name the FK: visited_districts makes a second profiles↔districts path (PGRST201).
  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "full_name, avatar_url, home_district:districts!profiles_home_district_id_fkey(name_en, name_bn)",
    )
    .eq("id", claims.sub)
    .maybeSingle();
  if (error) console.error("getViewer: profile read failed", error.code, error.message);

  // Untyped client: a to-one embed may be typed as an array, so accept both.
  const home = Array.isArray(profile?.home_district) ? profile.home_district[0] : profile?.home_district;

  return {
    id: claims.sub,
    email,
    fullName: profile?.full_name || email.split("@")[0] || "Traveller",
    avatarUrl: profile?.avatar_url ?? null,
    homeDistrict: home ? { nameEn: String(home.name_en), nameBn: String(home.name_bn) } : null,
  };
});

/** Like getViewer, but sends signed-out visitors to /login. */
export async function requireViewer(next = "/basecamp"): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(next)}`);
  return viewer;
}
