import type { Routes } from '@angular/router';

import { profileGuard } from './guards/profile.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/tabs/map',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'profile/new',
    loadComponent: () => import('./pages/profile-form/profile-form.page').then((m) => m.ProfileFormPage),
  },
  {
    path: 'profile/edit',
    canActivate: [profileGuard],
    loadComponent: () => import('./pages/profile-form/profile-form.page').then((m) => m.ProfileFormPage),
  },
  {
    path: 'person/:id',
    canActivate: [profileGuard],
    loadComponent: () => import('./pages/person/person.page').then((m) => m.PersonPage),
  },
  {
    path: '',
    canActivate: [profileGuard],
    loadChildren: () => import('./pages/tabs/tabs.routes').then((m) => m.routes),
  },
];
