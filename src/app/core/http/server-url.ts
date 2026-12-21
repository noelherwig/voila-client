import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

/**
 * The origin of voila-server, without a slash at the end. The value comes from the build settings
 * in `src/environments`. Unit tests replace it. See ADR-0015.
 */
export const SERVER_URL = new InjectionToken<string>('SERVER_URL', {
  factory: () => environment.serverUrl,
});
