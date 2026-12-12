"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  error?: string;
};

export async function loginCoach(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const rawUser = formData.get("username")?.toString().trim().toLowerCase() ?? "";
  const password = formData.get("password")?.toString() ?? "";

  if (!rawUser || !password) {
    return { error: "أدخل اسم المستخدم وكلمة المرور." };
  }

  const email = rawUser.includes("@") ? rawUser : `${rawUser}@ahmedsamra.com`;
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "اسم المستخدم أو كلمة المرور غير صحيحة." };
  }

  redirect("/coach");
}

export async function logoutCoach() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/coach/login");
}
