import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AccessCodeStore } from './access-code-store';

/**
 * Opens the dashboard in place of the login page, while an access code is saved.
 *
 * @returns True when no access code is saved. Otherwise the URL of the dashboard.
 */
export const loginPageGuard: CanActivateFn = () =>
  !inject(AccessCodeStore).hasAccessCode() || inject(Router).parseUrl('/');
