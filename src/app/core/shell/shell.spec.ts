import { type Routes } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { FakeStorage } from '@testing/fake-storage';
import { ACCESS_CODE_STORAGE_KEY } from '../auth/access-code-store';
import { PREFERS_DARK_QUERY } from '../theme/theme-tokens';
import { Shell } from './shell';

const ROUTES: Routes = [
  { path: '', pathMatch: 'full', data: { heading: 'Dashboard' }, children: [] },
  { path: 'tweede', data: { heading: 'Tweede pagina' }, children: [] },
  { path: 'zonder-kop', children: [] },
];

describe('Shell', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
    document.cookie = 'sidebar_state=; path=/; max-age=0';
  });

  describe('Skip link', () => {
    it('should render a skip link to the main content', async () => {
      await renderShell();

      expect(screen.getByRole('link', { name: 'Naar de inhoud' })).toHaveAttribute(
        'href',
        '#main-content',
      );
    });

    it('should move the focus to the main content when the skip link is activated', async () => {
      const user = userEvent.setup();
      await renderShell();

      await user.click(screen.getByRole('link', { name: 'Naar de inhoud' }));

      expect(screen.getByRole('main')).toHaveFocus();
    });

    it('should stay on the current page when the skip link is activated', async () => {
      await renderShell();
      const skipLinkClick = new MouseEvent('click', { bubbles: true, cancelable: true });

      screen.getByRole('link', { name: 'Naar de inhoud' }).dispatchEvent(skipLinkClick);

      expect(skipLinkClick.defaultPrevented).toBe(true);
    });
  });

  describe('Sidebar', () => {
    it('should show the app logo', async () => {
      await renderShell();

      expect(screen.getByRole('link', { name: 'Voilà AI Dashboard' })).toBeInTheDocument();
    });

    it('should show the tagline', async () => {
      await renderShell();

      expect(screen.getByText('Voor de juiste zet.')).toBeInTheDocument();
    });

    it('should show the dashboard in the menu', async () => {
      await renderShell();

      expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/');
    });

    it('should mark the dashboard as the current page on the dashboard', async () => {
      await renderShell();

      expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });

    it('should not mark the dashboard as the current page on a different page', async () => {
      const { navigate } = await renderShell();

      await navigate('/tweede');

      expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
    });

    it('should show the log out button while an access code is saved', async () => {
      await renderShell({ storedAccessCode: 'obvious-fake-access-code' });

      expect(screen.getByRole('button', { name: 'Uitloggen' })).toBeInTheDocument();
    });

    it('should show the theme toggle', async () => {
      await renderShell();

      expect(screen.getByRole('button', { name: 'Thema wijzigen' })).toBeInTheDocument();
    });
  });

  describe('Header', () => {
    it('should show the trigger of the menu', async () => {
      await renderShell();

      expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
    });

    it('should show the heading of the route as the main heading', async () => {
      await renderShell();

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dashboard');
    });

    it('should show the heading of the new route after a navigation', async () => {
      const { navigate } = await renderShell();

      await navigate('/tweede');

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tweede pagina');
    });

    it('should show no main heading for a route without a heading', async () => {
      const { navigate } = await renderShell();

      await navigate('/zonder-kop');

      expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    });
  });
});

async function renderShell(options: { storedAccessCode?: string } = {}) {
  return render(Shell, {
    routes: ROUTES,
    initialRoute: '/',
    providers: [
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
