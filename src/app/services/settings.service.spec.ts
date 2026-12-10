import { TestBed } from '@angular/core/testing';
import { Preferences } from '@capacitor/preferences';

import { type NearbyPerson } from '../models/location.model';

import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;

  beforeEach(async () => {
    await Preferences.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('first start: no profile, light mode, empty cache', async () => {
    expect(await service.getProfileId()).toBeNull();
    expect(await service.getAlertsOn()).toBe(true);
    expect(await service.getCachedNearby()).toEqual([]);
  });

  it('profile id: set, get, clear', async () => {
    await service.setProfileId('abc');
    expect(await service.getProfileId()).toBe('abc');
    await service.clearProfileId();
    expect(await service.getProfileId()).toBeNull();
  });

  it('alerts: off and on again', async () => {
    await service.setAlertsOn(false);
    expect(await service.getAlertsOn()).toBe(false);
    await service.setAlertsOn(true);
    expect(await service.getAlertsOn()).toBe(true);
  });

  it('cache: list comes back the same', async () => {
    const people: NearbyPerson[] = [
      {
        profile_id: 'm',
        name: 'Mara Schneider',
        is_bot: false,
        karma: -8,
        positive: 0,
        negative: 1,
        latitude: 47.5241,
        longitude: 7.6461,
        distance_m: 107,
        updated_at: '2026-12-10T10:00:00Z',
      },
    ];
    await service.setCachedNearby(people);
    expect(await service.getCachedNearby()).toEqual(people);
  });
});
