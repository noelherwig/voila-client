import { computed, DestroyRef, DOCUMENT, effect, inject, Service, signal } from '@angular/core';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { PREFERS_DARK_QUERY } from './theme-tokens';

/** Theme that the user chooses: light, dark or the operating system setting. */
export type ThemePreference = 'light' | 'dark' | 'system';

/** Theme that the app shows: light or dark. */
type ResolvedTheme = Exclude<ThemePreference, 'system'>;

const THEME_PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system'];

/** Storage key of the preference. The inline script in index.html also reads this key. */
export const THEME_STORAGE_KEY = 'theme-preference';

/**
 * Holds the theme preference of the user (light, dark or system). The service applies the
 * resulting theme to the document and stores the preference.
 */
@Service()
export class ThemeSettings {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(LOCAL_STORAGE);
  private readonly prefersDarkQuery = inject(PREFERS_DARK_QUERY);

  private readonly systemPrefersDark = signal(this.prefersDarkQuery.matches);

  readonly preference = signal<ThemePreference>(this.readStoredPreference());

  readonly resolvedTheme = computed<ResolvedTheme>(() => {
    const preference = this.preference();
    if (preference !== 'system') {
      return preference;
    }

    return this.systemPrefersDark() ? 'dark' : 'light';
  });

  constructor() {
    const updateSystemColorScheme = (event: MediaQueryListEvent): void =>
      this.systemPrefersDark.set(event.matches);
    this.prefersDarkQuery.addEventListener('change', updateSystemColorScheme);
    inject(DestroyRef).onDestroy(() =>
      this.prefersDarkQuery.removeEventListener('change', updateSystemColorScheme),
    );

    effect(() => this.applyTheme(this.resolvedTheme()));
    effect(() => this.storePreference(this.preference()));
  }

  /**
   * Sets the theme preference. The service then applies and stores it.
   *
   * @param preference The theme that the user chooses.
   */
  setPreference(preference: ThemePreference): void {
    this.preference.set(preference);
  }

  private applyTheme(theme: ResolvedTheme): void {
    const rootElement = this.document.documentElement;
    rootElement.classList.toggle('dark', theme === 'dark');
    rootElement.style.colorScheme = theme;
  }

  private readStoredPreference(): ThemePreference {
    try {
      const storedPreference = this.storage.getItem(THEME_STORAGE_KEY);
      return isThemePreference(storedPreference) ? storedPreference : 'system';
    } catch {
      // The storage can be unavailable, for example with blocked cookies. Then use the system theme.
      return 'system';
    }
  }

  private storePreference(preference: ThemePreference): void {
    try {
      this.storage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // The storage can be unavailable. Then the preference stays only for this session.
    }
  }
}

function isThemePreference(storedValue: unknown): storedValue is ThemePreference {
  return THEME_PREFERENCES.includes(storedValue as ThemePreference);
}
