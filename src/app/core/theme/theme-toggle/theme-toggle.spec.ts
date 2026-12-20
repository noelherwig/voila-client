import { signal } from '@angular/core';
import { lucideMoon, lucideSun } from '@ng-icons/lucide';
import { render, screen, within } from '@testing-library/angular';
import { ThemeSettings } from '../theme-settings';
import { ThemeToggle } from './theme-toggle';

/** Finds the `d` attribute of each `<path>` in SVG markup. */
const SVG_PATH_ATTRIBUTE = /\sd="([^"]*)"/g;

describe('ThemeToggle', () => {
  it('should render a button to change the theme', async () => {
    await renderToggle('light');

    expect(screen.getByRole('button', { name: 'Change theme' })).toBeInTheDocument();
  });

  it('should show the moon icon while the dark theme is active', async () => {
    await renderToggle('dark');

    expect(getTriggerIconPaths()).toEqual(getSvgPaths(lucideMoon));
  });

  it('should show the sun icon while the light theme is active', async () => {
    await renderToggle('light');

    expect(getTriggerIconPaths()).toEqual(getSvgPaths(lucideSun));
  });
});

async function renderToggle(resolvedTheme: 'light' | 'dark') {
  const fakeThemeSettings = {
    resolvedTheme: signal(resolvedTheme),
    preference: signal(resolvedTheme),
    setPreference: () => undefined,
  };

  return render(ThemeToggle, {
    providers: [{ provide: ThemeSettings, useValue: fakeThemeSettings }],
  });
}

function getTriggerIconPaths(): string[] {
  const triggerButton = screen.getByRole('button', { name: 'Change theme' });
  const triggerIcon = within(triggerButton).getByRole('img', { hidden: true });

  return getSvgPaths(triggerIcon.innerHTML);
}

function getSvgPaths(svgMarkup: string): string[] {
  return [...svgMarkup.matchAll(SVG_PATH_ATTRIBUTE)].map(([, pathData]) => pathData ?? '');
}
