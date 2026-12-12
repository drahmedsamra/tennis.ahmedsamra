export interface PlayerPackage {
  id: string;
  player_id: string;
  name: string;
  sessions_count: number;
  original_price: number | null;
  price: number;
  paid_amount: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlayerPackageWithUsage extends PlayerPackage {
  /** Number of reports/sessions linked to this package (computed automatically). */
  sessions_used: number;
}
