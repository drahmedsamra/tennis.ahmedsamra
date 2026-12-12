"use server";

import { revalidatePath } from "next/cache";

import { requireAdminCoach } from "@/lib/coach-auth";
import {
  createPaymentMethod,
  deletePaymentMethod,
  updatePaymentMethod,
} from "@/services/payment-methods";

function revalidateAll() {
  revalidatePath("/coach/payment-methods");
  revalidatePath("/");
  revalidatePath("/anas");
}

export async function addPaymentMethod(formData: FormData) {
  const title = formData.get("title")?.toString().trim() ?? "";
  const account_info = formData.get("account_info")?.toString().trim() ?? "";
  const notes = formData.get("notes")?.toString().trim() || null;
  const sort_order = Number(formData.get("sort_order")) || 0;
  const is_active = formData.get("is_active") !== "off";

  if (!title || !account_info) return;

  await createPaymentMethod({
    title,
    account_info,
    notes,
    sort_order,
    is_active,
  });

  revalidateAll();
}

export async function editPaymentMethod(id: string, formData: FormData) {
  const title = formData.get("title")?.toString().trim() ?? "";
  const account_info = formData.get("account_info")?.toString().trim() ?? "";
  const notes = formData.get("notes")?.toString().trim() || null;
  const sort_order = Number(formData.get("sort_order")) || 0;

  if (!title || !account_info) return;

  await updatePaymentMethod(id, {
    title,
    account_info,
    notes,
    sort_order,
  });

  revalidateAll();
}

export async function togglePaymentMethod(id: string, currentActive: boolean) {
  await updatePaymentMethod(id, { is_active: !currentActive });
  revalidateAll();
}

export async function removePaymentMethod(id: string) {
  await requireAdminCoach();
  await deletePaymentMethod(id);
  revalidateAll();
}
