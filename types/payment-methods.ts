export interface PaymentMethod {
  id: string;
  title: string;
  account_info: string;
  notes: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type NewPaymentMethod = Omit<
  PaymentMethod,
  "id" | "created_at" | "updated_at"
>;
