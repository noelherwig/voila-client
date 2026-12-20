import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { App } from './app';
import { routes } from './app.routes';
import { PREFERS_DARK_QUERY, THEME_STORAGE } from './core/theme/theme-tokens';

describe('routes', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  it('should show the dashboard at the root URL', async () => {
    const view = await renderApp();

    await view.navigate('/');

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Voilà AI Dashboard',
    );
  });

  it('should show the not-found page for an unknown URL', async () => {
    const view = await renderApp();

    await view.navigate('/does-not-exist');

    expect(
      await screen.findByRole('heading', { name: 'Pagina niet gevonden' }),
    ).toBeInTheDocument();
  });
});

async function renderApp() {
  return render(App, {
    providers: [
      provideRouter(routes),
      { provide: THEME_STORAGE, useValue: { getItem: () => null, setItem: () => undefined } },
      { provide: PREFERS_DARK_QUERY, useValue: new FakeMediaQuery(false) },
    ],
  });
}
