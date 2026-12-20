import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { App } from './app';
import { PREFERS_DARK_QUERY, THEME_STORAGE } from './core/theme/theme-tokens';

describe('App', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  it('should render the application shell', async () => {
    await render(App, {
      providers: [
        provideRouter([]),
        { provide: THEME_STORAGE, useValue: { getItem: () => null, setItem: () => undefined } },
        { provide: PREFERS_DARK_QUERY, useValue: new FakeMediaQuery(false) },
      ],
    });

    expect(screen.getByRole('banner')).toBeInTheDocument();
  });
});
