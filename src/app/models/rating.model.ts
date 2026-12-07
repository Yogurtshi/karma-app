export interface Rating {
  id: string;
  from_profile_id: string;
  to_profile_id: string;
  value: 1 | -1;
  created_at: string;
  updated_at: string;
}
