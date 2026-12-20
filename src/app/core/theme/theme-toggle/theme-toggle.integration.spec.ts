import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from './theme-toggle';

// Integration tests: the real theme service and the real Spartan dropdown menu. The tests run in a
// real browser (Vitest browser mode).

describe('ThemeToggle', () => {
  beforeEach(() => localStorage.clear());

  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  it('should apply and store the dark theme', async () => {
    const user = userEvent.setup();
    await openThemeMenu(user);
    const darkItem = await screen.findByRole('menuitemradio', { name: 'Dark' });

    await user.click(darkItem);

    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('theme-preference')).toBe('dark');
  });

  it('should store the system theme after a switch from the dark theme', async () => {
    const user = userEvent.setup();
    await openThemeMenu(user);
    await user.click(await screen.findByRole('menuitemradio', { name: 'Dark' }));
    const systemItem = await screen.findByRole('menuitemradio', { name: 'System' });

    await user.click(systemItem);

    expect(localStorage.getItem('theme-preference')).toBe('system');
  });
});

async function openThemeMenu(user: ReturnType<typeof userEvent.setup>) {
  await render(ThemeToggle);
  await user.click(screen.getByRole('button', { name: 'Change theme' }));
}
