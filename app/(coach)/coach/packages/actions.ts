"use server";

import { revalidatePath } from "next/cache";

import { requireAdminCoach } from "@/lib/coach-auth";
import {
  createPackage,
  deletePackage,
  updatePackage,
} from "@/services/packages";

function num(value: FormDataEntryValue | null) {
  const s = value?.toString().trim();
  return s ? Number(s) : null;
}

export async function addPackage(playerId: string, formData: FormData) {
  await createPackage({
    player_id: playerId,
    name: formData.get("name")?.toString().trim() || "باكدج",
    sessions_count: Math.max(1, Math.floor(num(formData.get("sessions_count")) ?? 1)),
    original_price: num(formData.get("original_price")),
    price: num(formData.get("price")) ?? 0,
    paid_amount: num(formData.get("paid_amount")) ?? 0,
    notes: formData.get("notes")?.toString().trim() || null,
  });
  revalidatePath(`/coach/players/${playerId}`);
}

export async function savePackagePayment(
  packageId: string,
  playerId: string,
  formData: FormData,
) {
  await updatePackage(packageId, {
    paid_amount: Math.max(0, num(formData.get("paid_amount")) ?? 0),
  });
  revalidatePath(`/coach/players/${playerId}`);
}

export async function markPackageFullyPaid(
  packageId: string,
  playerId: string,
  fullPrice: number,
) {
  await updatePackage(packageId, {
    paid_amount: Math.max(0, fullPrice),
  });
  revalidatePath(`/coach/players/${playerId}`);
}

export async function removePackage(packageId: string, playerId: string) {
  await requireAdminCoach();
  await deletePackage(packageId);
  revalidatePath(`/coach/players/${playerId}`);
}
