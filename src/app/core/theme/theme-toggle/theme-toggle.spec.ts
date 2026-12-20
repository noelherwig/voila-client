import { signal } from '@angular/core';
import { lucideMoon, lucideSun } from '@ng-icons/lucide';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { ThemeSettings } from '../theme-settings';
import { ThemeToggle } from './theme-toggle';

/** Finds the `d` attribute of each `<path>` in SVG markup. */
const SVG_PATH_ATTRIBUTE = /\sd="([^"]*)"/g;

describe('ThemeToggle', () => {
  it('should render a button to change the theme', async () => {
    await renderToggle('light');

    expect(screen.getByRole('button', { name: 'Thema wijzigen' })).toBeInTheDocument();
  });

  it('should show the moon icon while the dark theme is active', async () => {
    await renderToggle('dark');

    expect(getTriggerIconPaths()).toEqual(getSvgPaths(lucideMoon));
  });

  it('should show the sun icon while the light theme is active', async () => {
    await renderToggle('light');

    expect(getTriggerIconPaths()).toEqual(getSvgPaths(lucideSun));
  });

  describe('Theme choice', () => {
    it('should set the dark preference when the user chooses the dark theme', async () => {
      const user = userEvent.setup();
      const { setPreferenceSpy } = await renderToggle('light');
      await user.click(screen.getByRole('button', { name: 'Thema wijzigen' }));

      await user.click(await screen.findByRole('menuitemradio', { name: 'Donker' }));

      expect(setPreferenceSpy).toHaveBeenCalledWith('dark');
    });

    it('should check the option of the current preference', async () => {
      const user = userEvent.setup();
      await renderToggle('dark');

      await user.click(screen.getByRole('button', { name: 'Thema wijzigen' }));

      expect(await screen.findByRole('menuitemradio', { name: 'Donker' })).toBeChecked();
    });
  });
});

async function renderToggle(resolvedTheme: 'light' | 'dark') {
  const setPreferenceSpy = vi.fn();
  const fakeThemeSettings = {
    resolvedTheme: signal(resolvedTheme),
    preference: signal(resolvedTheme),
    setPreference: setPreferenceSpy,
  };

  await render(ThemeToggle, {
    providers: [{ provide: ThemeSettings, useValue: fakeThemeSettings }],
  });

  return { setPreferenceSpy };
}

function getTriggerIconPaths(): string[] {
  const triggerButton = screen.getByRole('button', { name: 'Thema wijzigen' });
  const triggerIcon = within(triggerButton).getByRole('img', { hidden: true });

  return getSvgPaths(triggerIcon.innerHTML);
}

function getSvgPaths(svgMarkup: string): string[] {
  return [...svgMarkup.matchAll(SVG_PATH_ATTRIBUTE)].map(([, pathData]) => pathData ?? '');
}
