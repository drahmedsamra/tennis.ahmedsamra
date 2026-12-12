import { createClient } from "@/lib/supabase/server";
import type {
  NewPaymentMethod,
  PaymentMethod,
} from "@/types/payment-methods";

export async function getPaymentMethods(
  onlyActive = false,
): Promise<PaymentMethod[]> {
  const supabase = await createClient();

  let query = supabase
    .from("payment_methods")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (onlyActive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []) as PaymentMethod[];
}

export async function createPaymentMethod(method: NewPaymentMethod) {
  const supabase = await createClient();
  const { error } = await supabase.from("payment_methods").insert(method);
  if (error) throw error;
}

export async function updatePaymentMethod(
  id: string,
  method: Partial<NewPaymentMethod>,
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("payment_methods")
    .update({ ...method, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deletePaymentMethod(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("payment_methods")
    .delete()
    .eq("id", id);
  if (error) throw error;
}
