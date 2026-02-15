import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./emailer/emailer.component').then((m) => m.EmailerComponent),
  },
  {
    path: 'error',
    loadComponent: () =>
      import('./error/api-error.component').then((m) => m.ApiErrorComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
