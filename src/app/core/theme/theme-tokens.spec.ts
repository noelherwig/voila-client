import { TestBed } from '@angular/core/testing';
import { WINDOW } from '@shared/browser-tokens';
import { PREFERS_DARK_QUERY } from './theme-tokens';

describe('Theme tokens', () => {
  it('should ask the browser if the operating system prefers a dark color scheme', () => {
    const fakeMediaQuery = { matches: true };
    const matchMediaSpy = vi.fn(() => fakeMediaQuery);
    TestBed.configureTestingModule({
      providers: [{ provide: WINDOW, useValue: { matchMedia: matchMediaSpy } }],
    });

    const prefersDarkQuery = TestBed.inject(PREFERS_DARK_QUERY);

    expect(prefersDarkQuery).toBe(fakeMediaQuery);
    expect(matchMediaSpy).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
  });
});
