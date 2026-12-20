import { DOCUMENT, inject, InjectionToken } from '@angular/core';

/** Browser storage that keeps the theme preference. */
export const THEME_STORAGE = new InjectionToken<Storage>('THEME_STORAGE', {
  providedIn: 'root',
  factory: () => (inject(DOCUMENT).defaultView as Window).localStorage,
});

/** Media query that reports whether the operating system prefers a dark color scheme. */
export const PREFERS_DARK_QUERY = new InjectionToken<MediaQueryList>('PREFERS_DARK_QUERY', {
  providedIn: 'root',
  factory: () =>
    (inject(DOCUMENT).defaultView as Window).matchMedia('(prefers-color-scheme: dark)'),
});
