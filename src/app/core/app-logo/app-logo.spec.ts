import { provideRouter } from '@angular/router';
import { lucideChessKnight } from '@ng-icons/lucide';
import { render, screen, within } from '@testing-library/angular';
import { AppLogo } from './app-logo';

/** Finds the `d` attribute of each `<path>` in SVG markup. */
const SVG_PATH_ATTRIBUTE = /\sd="([^"]*)"/g;

describe('AppLogo', () => {
  it('should link the app name to the dashboard', async () => {
    await renderLogo();

    expect(screen.getByRole('link', { name: 'Voilà AI Dashboard' })).toHaveAttribute('href', '/');
  });

  it('should show the knight logo in the link to the dashboard', async () => {
    await renderLogo();

    expect(getHomeLinkLogoPaths()).toEqual(getSvgPaths(lucideChessKnight));
  });

  it('should show the tagline below the app name in the link to the dashboard', async () => {
    await renderLogo();

    const homeLink = screen.getByRole('link', { name: 'Voilà AI Dashboard' });

    expect(within(homeLink).getByText('Voor de juiste zet.')).toBeInTheDocument();
  });
});

async function renderLogo() {
  return render(AppLogo, { providers: [provideRouter([])] });
}

function getHomeLinkLogoPaths(): string[] {
  const homeLink = screen.getByRole('link', { name: 'Voilà AI Dashboard' });
  const logo = within(homeLink).getByRole('img', { hidden: true });

  return getSvgPaths(logo.innerHTML);
}

function getSvgPaths(svgMarkup: string): string[] {
  return [...svgMarkup.matchAll(SVG_PATH_ATTRIBUTE)].map(([, pathData]) => pathData ?? '');
}
