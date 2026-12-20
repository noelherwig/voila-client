import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AccessCodeStore } from './access-code-store';

/**
 * Opens the login page in place of a route that needs the access code, while no code is saved.
 *
 * @returns True when an access code is saved. Otherwise the URL of the login page.
 */
export const accessCodeGuard: CanActivateFn = () =>
  inject(AccessCodeStore).hasAccessCode() || inject(Router).parseUrl('/login');
