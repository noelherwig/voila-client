import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { PREFERS_DARK_QUERY, THEME_STORAGE } from './theme-tokens';
import { THEME_STORAGE_KEY, ThemeSettings } from './theme-settings';

describe('ThemeSettings', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  describe('Stored preference', () => {
    it('should default to the system preference when nothing is stored', () => {
      provideFakes({ stored: null });

      const themeSettings = createThemeSettings();

      expect(themeSettings.preference()).toBe('system');
    });

    it('should ignore an invalid stored value', () => {
      provideFakes({ stored: 'purple' });

      const themeSettings = createThemeSettings();

      expect(themeSettings.preference()).toBe('system');
    });

    it('should restore and apply a stored preference', () => {
      provideFakes({ stored: 'dark' });

      const themeSettings = createThemeSettings();

      expect(themeSettings.preference()).toBe('dark');
      expect(getRootElement()).toHaveClass('dark');
    });

    it('should apply and store an explicit preference', () => {
      const { fakeStorage } = provideFakes({ isSystemDark: true });
      const themeSettings = createThemeSettings();

      themeSettings.setPreference('light');
      TestBed.tick();

      expect(themeSettings.resolvedTheme()).toBe('light');
      expect(getRootElement()).not.toHaveClass('dark');
      expect(fakeStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    });
  });

  describe('Unavailable storage', () => {
    it('should fall back to "system" when storage cannot be read', () => {
      provideFakes({ fakeStorage: createBlockedStorage() });

      const themeSettings = createThemeSettings();

      expect(themeSettings.preference()).toBe('system');
    });

    it('should keep working when storage cannot be written', () => {
      provideFakes({ fakeStorage: createBlockedStorage() });
      const themeSettings = createThemeSettings();

      themeSettings.setPreference('dark');
      TestBed.tick();

      expect(themeSettings.resolvedTheme()).toBe('dark');
    });
  });

  describe('Operating system color scheme', () => {
    it('should resolve to light while the operating system prefers light', () => {
      provideFakes({ isSystemDark: false });

      const themeSettings = createThemeSettings();

      expect(themeSettings.resolvedTheme()).toBe('light');
    });

    it('should follow the operating system while the preference is "system"', () => {
      const { fakeMediaQuery } = provideFakes({ isSystemDark: false });
      const themeSettings = createThemeSettings();

      fakeMediaQuery.change(true);
      TestBed.tick();

      expect(themeSettings.resolvedTheme()).toBe('dark');
      expect(getRootElement()).toHaveClass('dark');
      expect(getRootElement().style.colorScheme).toBe('dark');
    });

    it('should listen to the operating system after creation', () => {
      const { fakeMediaQuery } = provideFakes();

      createThemeSettings();

      expect(fakeMediaQuery.listenerCount).toBe(1);
    });

    it('should stop listening to the operating system when destroyed', () => {
      const { fakeMediaQuery } = provideFakes();
      createThemeSettings();

      TestBed.resetTestingModule();

      expect(fakeMediaQuery.listenerCount).toBe(0);
    });
  });
});

function createBlockedStorage(): Storage {
  return {
    getItem: () => {
      throw new Error('blocked');
    },
    setItem: () => {
      throw new Error('blocked');
    },
  } as unknown as Storage;
}

function provideFakes(
  options: { stored?: string | null; isSystemDark?: boolean; fakeStorage?: Storage } = {},
) {
  const fakeStorage = options.fakeStorage ?? createFakeStorage(options.stored ?? null);
  const fakeMediaQuery = new FakeMediaQuery(options.isSystemDark ?? false);

  TestBed.configureTestingModule({
    providers: [
      { provide: THEME_STORAGE, useValue: fakeStorage },
      { provide: PREFERS_DARK_QUERY, useValue: fakeMediaQuery },
    ],
  });

  return { fakeStorage, fakeMediaQuery };
}

function createThemeSettings(): ThemeSettings {
  const themeSettings = TestBed.inject(ThemeSettings);
  TestBed.tick();
  return themeSettings;
}

function getRootElement(): HTMLElement {
  return TestBed.inject(DOCUMENT).documentElement;
}

function createFakeStorage(stored: string | null): Pick<Storage, 'getItem' | 'setItem'> {
  let storedValue = stored;

  return {
    getItem: () => storedValue,
    setItem: (_key: string, newValue: string) => {
      storedValue = newValue;
    },
  };
}
