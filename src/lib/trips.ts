import "server-only";
import type { TripScene } from "./trip-schemas";
import { requireViewer } from "./dal";
import { createClient } from "./supabase/server";

type PlaceName = { id: number; name_en: string; name_bn: string };

export type MyTrip = {
  id: string;
  title: string;
  startDate: string | null;
  endDate: string | null;
  status: "planning" | "locked" | "ongoing" | "completed" | "cancelled";
  scene: TripScene;
  inviteCode: string;
  myRole: "owner" | "admin" | "member";
  members: number;
  confirmed: number;
  startDistrict: PlaceName | null;
  districts: PlaceName[];
};

type Row = {
  id: string;
  title: string;
  start_date: string | null;
  end_date: string | null;
  status: MyTrip["status"];
  scene: TripScene;
  invite_code: string;
  my_role: MyTrip["myRole"];
  members: number;
  confirmed: number;
  start_district: PlaceName | null;
  districts: PlaceName[] | null;
};

/** The signed-in person's trips (RLS + my_trips() keep it to their own). */
export async function getMyTrips(): Promise<MyTrip[]> {
  await requireViewer();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_trips");
  if (error) throw new Error("Could not load trips");
  return (data as Row[]).map((r) => ({
    id: r.id,
    title: r.title,
    startDate: r.start_date,
    endDate: r.end_date,
    status: r.status,
    scene: r.scene,
    inviteCode: r.invite_code,
    myRole: r.my_role,
    members: r.members,
    confirmed: r.confirmed,
    startDistrict: r.start_district,
    districts: r.districts ?? [],
  }));
}
