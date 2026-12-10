import { inject, Service } from '@angular/core';

import { type Location, type NearbyPerson } from '../models/location.model';

import { ProfileService } from './profile.service';
import { SupabaseService } from './supabase.service';

type Position = Pick<Location, 'latitude' | 'longitude'>;

/** You can only rate people this close (fixed; the warning radius is separate and set per profile). */
export const RATING_RADIUS_M = 100;

export function distanceInMeters(a: Position, b: Position): number {
  const earthRadius = 6371000;
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.sqrt(h));
}

@Service()
export class LocationService {
  private readonly supabase = inject(SupabaseService).client;
  private readonly profiles = inject(ProfileService);

  async upsertOwn(profileId: string, latitude: number, longitude: number): Promise<void> {
    const { error } = await this.supabase
      .from('locations')
      .upsert({ profile_id: profileId, latitude, longitude, updated_at: new Date().toISOString() });
    if (error) throw error;
  }

  async getNearby(ownId: string): Promise<NearbyPerson[]> {
    const { data: locations, error } = await this.supabase.from('locations').select('*');
    if (error) throw error;

    const own = locations.find((l) => l.profile_id === ownId);
    if (!own) return [];

    const people = await this.profiles.getAllWithKarma();
    const nearby: NearbyPerson[] = [];
    for (const person of people) {
      const location = locations.find((l) => l.profile_id === person.profile_id);
      if (!location || person.profile_id === ownId) continue;
      nearby.push({
        ...person,
        latitude: location.latitude,
        longitude: location.longitude,
        distance_m: distanceInMeters(own, location),
        updated_at: location.updated_at,
      });
    }
    return nearby;
  }
}
