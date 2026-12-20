import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { FakeStorage } from '@testing/fake-storage';
import { App } from './app';
import { routes } from './app.routes';
import { PREFERS_DARK_QUERY } from './core/theme/theme-tokens';

describe('App', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  it('should render the page of the route', async () => {
    const view = await render(App, {
      providers: [
        provideRouter(routes),
        { provide: LOCAL_STORAGE, useValue: new FakeStorage() },
        { provide: PREFERS_DARK_QUERY, useValue: new FakeMediaQuery(false) },
      ],
    });

    await view.navigate('/login');

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Inloggen');
  });
});
