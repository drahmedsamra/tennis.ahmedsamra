"use server";

import { revalidatePath } from "next/cache";

import { requireAdminCoach } from "@/lib/coach-auth";
import {
  createCoachAccount,
  deleteCoachAccount,
  updateCoachAccount,
} from "@/services/coaches";
import type { CoachRole } from "@/types/coaches";

export async function addCoachAction(formData: FormData) {
  await requireAdminCoach();

  const display_name = formData.get("display_name")?.toString().trim() ?? "";
  const username = formData.get("username")?.toString().trim().toLowerCase() ?? "";
  const password = formData.get("password")?.toString() ?? "";
  const role = (formData.get("role")?.toString() === "admin" ? "admin" : "coach") as CoachRole;

  await createCoachAccount({
    display_name,
    username,
    password,
    role,
  });

  revalidatePath("/coach/coaches");
}

export async function updateCoachAction(id: string, formData: FormData) {
  await requireAdminCoach();

  const display_name = formData.get("display_name")?.toString().trim();
  const role = (formData.get("role")?.toString() === "admin" ? "admin" : "coach") as CoachRole;
  const password = formData.get("password")?.toString();

  await updateCoachAccount(id, {
    display_name,
    role,
    password: password || undefined,
  });

  revalidatePath("/coach/coaches");
}

export async function toggleCoachActiveAction(id: string, currentActive: boolean) {
  const admin = await requireAdminCoach();
  if (admin.id === id) return;

  await updateCoachAccount(id, { is_active: !currentActive });
  revalidatePath("/coach/coaches");
}

export async function removeCoachAction(id: string) {
  const admin = await requireAdminCoach();
  if (admin.id === id) return;

  await deleteCoachAccount(id);
  revalidatePath("/coach/coaches");
}
