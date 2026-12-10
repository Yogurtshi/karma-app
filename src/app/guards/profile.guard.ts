import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';

import { ProfileService } from '../services/profile.service';
import { SettingsService } from '../services/settings.service';

export const profileGuard: CanActivateFn = async () => {
  const settings = inject(SettingsService);
  const profiles = inject(ProfileService);
  const router = inject(Router);

  const id = await settings.getProfileId();
  if (!id) return router.createUrlTree(['/login']);

  try {
    const profile = await profiles.getById(id);
    // deleted (e.g. after a database reset) or a bot: nobody may keep using the app as that profile
    if (!profile || profile.is_bot) {
      await settings.clearProfileId();
      return router.createUrlTree(['/login']);
    }
  } catch {
    // offline: trust the saved id, the map then shows the cached people
  }
  return true;
};
