import { createClient } from "@/lib/supabase/server";
import type {
  PlayerPackage,
  PlayerPackageWithUsage,
} from "@/types/packages";

/** Packages (with auto-counted sessions used) — optionally for one player. */
export async function getPackages(
  playerId?: string,
): Promise<PlayerPackageWithUsage[]> {
  const supabase = await createClient();

  let query = supabase
    .from("player_packages")
    .select("*, player_reports(id, sessions_count)")
    .order("created_at", { ascending: false });

  if (playerId) query = query.eq("player_id", playerId);

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((row) => {
    const { player_reports, ...pkg } = row as PlayerPackage & {
      player_reports: { id: string; sessions_count?: number | null }[] | null;
    };
    const used = (player_reports ?? []).reduce(
      (sum, r) => sum + (r.sessions_count != null ? Number(r.sessions_count) : 0),
      0,
    );
    return { ...pkg, sessions_used: Math.round(used * 10) / 10 };
  });
}

export async function createPackage(
  pkg: Omit<PlayerPackage, "id" | "created_at" | "updated_at">,
) {
  const supabase = await createClient();
  const { error } = await supabase.from("player_packages").insert(pkg);
  if (error) throw error;
}

export async function updatePackage(
  id: string,
  pkg: Partial<Omit<PlayerPackage, "id" | "created_at" | "updated_at">>,
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("player_packages")
    .update({ ...pkg, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deletePackage(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("player_packages")
    .delete()
    .eq("id", id);
  if (error) throw error;
}
