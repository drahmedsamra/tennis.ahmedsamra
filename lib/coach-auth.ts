import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { CoachProfile } from "@/types/coaches";

export async function getCurrentCoach(): Promise<CoachProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("coaches")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profile) {
    if (!profile.is_active) return null;
    return profile as CoachProfile;
  }

  const fallbackUsername =
    (user.user_metadata?.username as string | undefined) ||
    user.email?.split("@")[0] ||
    "coach";

  return {
    id: user.id,
    username: fallbackUsername.toLowerCase(),
    display_name: fallbackUsername,
    role: fallbackUsername.toLowerCase() === "samra" ? "admin" : "coach",
    is_active: true,
    created_at: user.created_at,
    updated_at: user.created_at,
  };
}

export async function requireCoach(): Promise<CoachProfile> {
  const coach = await getCurrentCoach();
  if (!coach) {
    redirect("/coach/login");
  }
  return coach;
}

export async function requireAdminCoach(): Promise<CoachProfile> {
  const coach = await requireCoach();
  if (coach.role !== "admin") {
    redirect("/coach");
  }
  return coach;
}

export function canManageReport(
  coach: Pick<CoachProfile, "role" | "username">,
  authorUsername?: string | null,
) {
  if (coach.role === "admin") return true;
  if (!authorUsername) return false;
  return authorUsername.toLowerCase() === coach.username.toLowerCase();
}
