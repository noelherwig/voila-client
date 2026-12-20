import { provideRouter } from '@angular/router';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { FakeStorage } from '@testing/fake-storage';
import { ACCESS_CODE_STORAGE_KEY } from '../auth/access-code-store';
import { PREFERS_DARK_QUERY } from '../theme/theme-tokens';
import { Shell } from './shell';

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

  it('should show the app logo', async () => {
    await renderShell();

    expect(screen.getByRole('link', { name: 'Voilà AI Dashboard' })).toBeInTheDocument();
  });

  it('should show the log out button while an access code is saved', async () => {
    await renderShell({ storedAccessCode: 'obvious-fake-access-code' });

    expect(screen.getByRole('button', { name: 'Uitloggen' })).toBeInTheDocument();
  });

  it('should show the log out button after the theme toggle in the header', async () => {
    await renderShell({ storedAccessCode: 'obvious-fake-access-code' });

    const headerButtons = within(screen.getByRole('banner')).getAllByRole('button');

    expect(headerButtons).toEqual([
      screen.getByRole('button', { name: 'Thema wijzigen' }),
      screen.getByRole('button', { name: 'Uitloggen' }),
    ]);
  });
});

async function renderShell(options: { storedAccessCode?: string } = {}) {
  return render(Shell, {
    providers: [
      provideRouter([]),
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
