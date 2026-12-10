import type { ProfileKarma } from './profile.model';

export interface Location {
  profile_id: string;
  latitude: number;
  longitude: number;
  updated_at: string;
}

export interface NearbyPerson extends ProfileKarma {
  latitude: number;
  longitude: number;
  distance_m: number;
  /** when their location was last updated (for «Last seen») */
  updated_at: string;
}
