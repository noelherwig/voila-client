import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { FakeStorage } from '@testing/fake-storage';
import { App } from './app';
import { routes } from './app.routes';
import { ACCESS_CODE_STORAGE_KEY } from './core/auth/access-code-store';
import { PREFERS_DARK_QUERY } from './core/theme/theme-tokens';

describe('routes', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  describe('Logged in', () => {
    it('should show the dashboard in the shell at the root URL', async () => {
      const view = await renderApp({ storedAccessCode: 'obvious-fake-access-code' });

      await view.navigate('/');

      expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Dashboard');
      expect(screen.getByRole('link', { name: 'Naar de inhoud' })).toBeInTheDocument();
    });

    it('should show the not-found page without the shell for an unknown URL', async () => {
      const view = await renderApp({ storedAccessCode: 'obvious-fake-access-code' });

      await view.navigate('/does-not-exist');

      expect(
        await screen.findByRole('heading', { level: 1, name: 'Pagina niet gevonden' }),
      ).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Naar de inhoud' })).not.toBeInTheDocument();
    });

    it('should show the dashboard in place of the login page', async () => {
      const view = await renderApp({ storedAccessCode: 'obvious-fake-access-code' });

      await view.navigate('/login');

      expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Dashboard');
    });
  });

  describe('Logged out', () => {
    it('should show the login page at the root URL', async () => {
      const view = await renderApp();

      await view.navigate('/');

      expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Inloggen');
    });

    it('should show the login page without the header of the shell', async () => {
      const view = await renderApp();

      await view.navigate('/login');

      expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Inloggen');
      expect(screen.queryByRole('link', { name: 'Naar de inhoud' })).not.toBeInTheDocument();
    });

    it('should show the not-found page for an unknown URL', async () => {
      const view = await renderApp();

      await view.navigate('/does-not-exist');

      expect(
        await screen.findByRole('heading', { name: 'Pagina niet gevonden' }),
      ).toBeInTheDocument();
    });
  });
});

async function renderApp(options: { storedAccessCode?: string } = {}) {
  return render(App, {
    providers: [
      provideRouter(routes),
      {
        provide: LOCAL_STORAGE,
        useValue: new FakeStorage(
          options.storedAccessCode ? { [ACCESS_CODE_STORAGE_KEY]: options.storedAccessCode } : {},
        ),
      },
      { provide: PREFERS_DARK_QUERY, useValue: new FakeMediaQuery(false) },
    ],
  });
}
