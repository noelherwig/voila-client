import { inject, InjectionToken } from '@angular/core';
import { WINDOW } from '@shared/browser-tokens';

/** Media query that reports whether the operating system prefers a dark color scheme. */
export const PREFERS_DARK_QUERY = new InjectionToken<MediaQueryList>('PREFERS_DARK_QUERY', {
  providedIn: 'root',
  factory: () => inject(WINDOW).matchMedia('(prefers-color-scheme: dark)'),
});
