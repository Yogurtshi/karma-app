export interface Profile {
  id: string;
  name: string;
  is_bot: boolean;
  warn_radius_m: number;
  base_karma: number;
  created_at: string;
}

export interface ProfileKarma {
  profile_id: string;
  name: string;
  is_bot: boolean;
  karma: number;
  positive: number;
  negative: number;
}
