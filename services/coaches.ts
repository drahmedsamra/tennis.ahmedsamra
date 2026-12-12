import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CoachProfile, CoachRole } from "@/types/coaches";

export async function getCoaches(): Promise<CoachProfile[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("coaches")
    .select("*")
    .order("role", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as CoachProfile[];
}

export async function createCoachAccount(input: {
  username: string;
  display_name: string;
  password: string;
  role: CoachRole;
}) {
  const username = input.username.trim().toLowerCase().replace(/\s+/g, "");
  if (!username || !input.password || !input.display_name.trim()) {
    throw new Error("أدخل الاسم واسم المستخدم وكلمة المرور.");
  }

  const email = username.includes("@") ? username : `${username}@ahmedsamra.com`;
  const admin = createAdminClient();

  const { data: authData, error: authErr } = await admin.auth.admin.createUser({
    email,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      username,
      display_name: input.display_name.trim(),
      role: input.role,
    },
  });

  if (authErr || !authData.user) {
    throw new Error(authErr?.message || "تعذر إنشاء حساب المدرب.");
  }

  const { error: dbErr } = await admin.from("coaches").insert({
    id: authData.user.id,
    username,
    display_name: input.display_name.trim(),
    role: input.role,
    is_active: true,
  });

  if (dbErr) {
    await admin.auth.admin.deleteUser(authData.user.id);
    throw new Error(dbErr.message);
  }
}

export async function updateCoachAccount(
  id: string,
  input: {
    display_name?: string;
    role?: CoachRole;
    is_active?: boolean;
    password?: string;
  },
) {
  const admin = createAdminClient();

  if (input.password && input.password.trim().length > 0) {
    const { error: pwErr } = await admin.auth.admin.updateUserById(id, {
      password: input.password.trim(),
    });
    if (pwErr) throw new Error(pwErr.message);
  }

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.display_name !== undefined) patch.display_name = input.display_name.trim();
  if (input.role !== undefined) patch.role = input.role;
  if (input.is_active !== undefined) patch.is_active = input.is_active;

  const { error } = await admin.from("coaches").update(patch).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteCoachAccount(id: string) {
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) throw new Error(error.message);
}
