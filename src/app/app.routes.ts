import { type Routes } from '@angular/router';
import { APP_NAME } from './core/app-info';

export const routes: Routes = [
  {
    path: '',
    title: APP_NAME,
    loadComponent: () =>
      import('./pages/dashboard/dashboard').then((dashboardModule) => dashboardModule.Dashboard),
  },
  {
    path: '**',
    title: `Pagina niet gevonden | ${APP_NAME}`,
    loadComponent: () =>
      import('./pages/not-found/not-found').then((notFoundModule) => notFoundModule.NotFound),
  },
];
