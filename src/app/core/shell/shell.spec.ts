import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { PREFERS_DARK_QUERY, THEME_STORAGE } from '../theme/theme-tokens';
import { Shell } from './shell';

describe('Shell', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  it('should render a skip link to the main content', async () => {
    await renderShell();

    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
  });

  it('should move the focus to the main content when the skip link is activated', async () => {
    const user = userEvent.setup();
    await renderShell();

    await user.click(screen.getByRole('link', { name: 'Skip to content' }));

    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('should stay on the current page when the skip link is activated', async () => {
    await renderShell();
    const skipLinkClick = new MouseEvent('click', { bubbles: true, cancelable: true });

    screen.getByRole('link', { name: 'Skip to content' }).dispatchEvent(skipLinkClick);

    expect(skipLinkClick.defaultPrevented).toBe(true);
  });

  it('should link the app name to the home page', async () => {
    await renderShell();

    expect(screen.getByRole('link', { name: 'Angular Spartan Template' })).toHaveAttribute(
      'href',
      '/',
    );
  });
});

async function renderShell() {
  return render(Shell, {
    providers: [
      provideRouter([]),
      { provide: THEME_STORAGE, useValue: { getItem: () => null, setItem: () => undefined } },
      { provide: PREFERS_DARK_QUERY, useValue: new FakeMediaQuery(false) },
    ],
  });
}
