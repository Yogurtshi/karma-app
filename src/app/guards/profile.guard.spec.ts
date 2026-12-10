import { TestBed } from '@angular/core/testing';
import {
  type ActivatedRouteSnapshot,
  type CanActivateFn,
  Router,
  type RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Preferences } from '@capacitor/preferences';

import { SettingsService } from '../services/settings.service';

import { profileGuard } from './profile.guard';

describe('profileGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => profileGuard(...guardParameters));

  const run = () => executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);

  beforeEach(async () => {
    await Preferences.clear();
    TestBed.configureTestingModule({});
  });

  it('no profile → redirect to /login', async () => {
    const result = await run();
    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('profile selected → page may open', async () => {
    await TestBed.inject(SettingsService).setProfileId('abc');
    expect(await run()).toBe(true);
  });
});
