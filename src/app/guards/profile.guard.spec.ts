import { TestBed } from '@angular/core/testing';
import {
  type ActivatedRouteSnapshot,
  type CanActivateFn,
  Router,
  type RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Preferences } from '@capacitor/preferences';

import { ProfileService } from '../services/profile.service';
import { SettingsService } from '../services/settings.service';

import { profileGuard } from './profile.guard';

describe('profileGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => profileGuard(...guardParameters));

  const run = () => executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);
  const getById = vi.fn();
  const toLogin = (result: unknown) =>
    result instanceof UrlTree && TestBed.inject(Router).serializeUrl(result) === '/login';

  beforeEach(async () => {
    await Preferences.clear();
    getById.mockReset();
    TestBed.configureTestingModule({ providers: [{ provide: ProfileService, useValue: { getById } }] });
  });

  it('no profile → redirect to /login', async () => {
    expect(toLogin(await run())).toBe(true);
  });

  it('real person selected → page may open', async () => {
    await TestBed.inject(SettingsService).setProfileId('abc');
    getById.mockResolvedValue({ id: 'abc', is_bot: false });
    expect(await run()).toBe(true);
  });

  it('saved id is now a bot or gone → forget it and go to /login', async () => {
    const settings = TestBed.inject(SettingsService);
    for (const profile of [{ id: 'abc', is_bot: true }, null]) {
      await settings.setProfileId('abc');
      getById.mockResolvedValue(profile);
      expect(toLogin(await run())).toBe(true);
      expect(await settings.getProfileId()).toBeNull();
    }
  });

  it('offline → trust the saved id', async () => {
    await TestBed.inject(SettingsService).setProfileId('abc');
    getById.mockRejectedValue(new Error('offline'));
    expect(await run()).toBe(true);
  });
});
