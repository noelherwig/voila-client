import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PREFERS_DARK_QUERY, THEME_STORAGE } from './theme-tokens';

describe('Theme tokens', () => {
  afterEach(() => {
    Reflect.deleteProperty(getWindow(), 'matchMedia');
  });

  it('should keep the theme preference in the local storage of the browser', () => {
    const themeStorage = TestBed.inject(THEME_STORAGE);

    expect(themeStorage).toBe(getWindow().localStorage);
  });

  it('should ask the browser if the operating system prefers a dark color scheme', () => {
    const fakeMediaQuery = { matches: true };
    const matchMediaSpy = vi.fn(() => fakeMediaQuery);
    Object.assign(getWindow(), { matchMedia: matchMediaSpy });

    const prefersDarkQuery = TestBed.inject(PREFERS_DARK_QUERY);

    expect(prefersDarkQuery).toBe(fakeMediaQuery);
    expect(matchMediaSpy).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
  });
});

function getWindow(): Window {
  return TestBed.inject(DOCUMENT).defaultView as Window;
}
