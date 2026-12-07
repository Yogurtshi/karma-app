import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';

import { SettingsService } from '../services/settings.service';

export const profileGuard: CanActivateFn = async () => {
  const settings = inject(SettingsService);
  const router = inject(Router);

  const id = await settings.getProfileId();
  if (id) return true;
  return router.createUrlTree(['/login']);
};
