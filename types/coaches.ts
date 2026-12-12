export type CoachRole = "admin" | "coach";

export interface CoachProfile {
  id: string;
  username: string;
  display_name: string;
  role: CoachRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
