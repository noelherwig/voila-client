import { type Routes } from '@angular/router';
import { accessCodeGuard } from './core/auth/access-code-guard';
import { loginPageGuard } from './core/auth/login-page-guard';
import { APP_NAME } from './core/app-info';
import { Shell } from './core/shell/shell';

export const routes: Routes = [
  {
    path: 'login',
    title: `Inloggen | ${APP_NAME}`,
    canActivate: [loginPageGuard],
    loadComponent: () => import('./pages/login/login').then((loginModule) => loginModule.Login),
  },
  {
    path: '',
    component: Shell,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: APP_NAME,
        data: { heading: 'Dashboard' },
        canActivate: [accessCodeGuard],
        loadComponent: () =>
          import('./pages/dashboard/dashboard').then(
            (dashboardModule) => dashboardModule.Dashboard,
          ),
      },
    ],
  },
  {
    path: '**',
    title: `Pagina niet gevonden | ${APP_NAME}`,
    loadComponent: () =>
      import('./pages/not-found/not-found').then((notFoundModule) => notFoundModule.NotFound),
  },
];
