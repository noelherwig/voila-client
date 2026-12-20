import { provideRouter } from '@angular/router';
import { lucideChessKnight } from '@ng-icons/lucide';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { FakeStorage } from '@testing/fake-storage';
import { PREFERS_DARK_QUERY } from '../theme/theme-tokens';
import { Shell } from './shell';

/** Finds the `d` attribute of each `<path>` in SVG markup. */
const SVG_PATH_ATTRIBUTE = /\sd="([^"]*)"/g;

describe('Shell', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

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

  it('should link the app name to the dashboard', async () => {
    await renderShell();

    expect(screen.getByRole('link', { name: 'Voilà AI Dashboard' })).toHaveAttribute('href', '/');
  });

  it('should show the knight logo in the link to the home page', async () => {
    await renderShell();

    expect(getHomeLinkLogoPaths()).toEqual(getSvgPaths(lucideChessKnight));
  });
});

async function renderShell() {
  return render(Shell, {
    providers: [
      provideRouter([]),
      { provide: LOCAL_STORAGE, useValue: new FakeStorage() },
      { provide: PREFERS_DARK_QUERY, useValue: new FakeMediaQuery(false) },
    ],
  });
}

function getHomeLinkLogoPaths(): string[] {
  const homeLink = screen.getByRole('link', { name: 'Voilà AI Dashboard' });
  const logo = within(homeLink).getByRole('img', { hidden: true });

  return getSvgPaths(logo.innerHTML);
}

function getSvgPaths(svgMarkup: string): string[] {
  return [...svgMarkup.matchAll(SVG_PATH_ATTRIBUTE)].map(([, pathData]) => pathData ?? '');
}
