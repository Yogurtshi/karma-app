import { Service } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

import { type NearbyPerson } from '../models/location.model';

@Service()
export class SettingsService {
  async getProfileId(): Promise<string | null> {
    const { value } = await Preferences.get({ key: 'current_profile_id' });
    return value;
  }

  async setProfileId(id: string): Promise<void> {
    await Preferences.set({ key: 'current_profile_id', value: id });
  }

  async clearProfileId(): Promise<void> {
    await Preferences.remove({ key: 'current_profile_id' });
  }

  /** Warn me about bad karma nearby (default: on). */
  async getAlertsOn(): Promise<boolean> {
    const { value } = await Preferences.get({ key: 'alerts_on' });
    return value !== 'false';
  }

  async setAlertsOn(on: boolean): Promise<void> {
    await Preferences.set({ key: 'alerts_on', value: String(on) });
  }

  async getCachedNearby(): Promise<NearbyPerson[]> {
    const { value } = await Preferences.get({ key: 'cache_nearby' });
    if (!value) return [];
    return JSON.parse(value);
  }

  async setCachedNearby(people: NearbyPerson[]): Promise<void> {
    await Preferences.set({ key: 'cache_nearby', value: JSON.stringify(people) });
  }
}
