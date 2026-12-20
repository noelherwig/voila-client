import { type Routes } from '@angular/router';
import { accessCodeGuard } from './core/access-code/access-code-guard';
import { loginPageGuard } from './core/access-code/login-page-guard';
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
        title: APP_NAME,
        canActivate: [accessCodeGuard],
        loadComponent: () =>
          import('./pages/dashboard/dashboard').then(
            (dashboardModule) => dashboardModule.Dashboard,
          ),
      },
      {
        path: '**',
        title: `Pagina niet gevonden | ${APP_NAME}`,
        loadComponent: () =>
          import('./pages/not-found/not-found').then((notFoundModule) => notFoundModule.NotFound),
      },
    ],
  },
];
