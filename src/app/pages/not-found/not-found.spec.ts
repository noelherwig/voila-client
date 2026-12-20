import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { PREFERS_DARK_QUERY } from '@core/theme/theme-tokens';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { FakeStorage } from '@testing/fake-storage';
import { NotFound } from './not-found';

describe('NotFound', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  it('should render the not-found heading as the main heading', async () => {
    await renderNotFound();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Pagina niet gevonden' }),
    ).toBeInTheDocument();
  });

  it('should tell the user to check the address', async () => {
    await renderNotFound();

    expect(
      screen.getByText(
        'Deze pagina bestaat niet. Controleer het adres of ga terug naar de startpagina.',
      ),
    ).toBeInTheDocument();
  });

  it('should link back to the dashboard', async () => {
    await renderNotFound();

    expect(screen.getByRole('link', { name: 'Naar de startpagina' })).toHaveAttribute('href', '/');
  });

  it('should show the app logo', async () => {
    await renderNotFound();

    expect(screen.getByRole('link', { name: 'Voilà AI Dashboard' })).toBeInTheDocument();
  });

  it('should show the theme toggle', async () => {
    await renderNotFound();

    expect(screen.getByRole('button', { name: 'Thema wijzigen' })).toBeInTheDocument();
  });
});

async function renderNotFound() {
  await render(NotFound, {
    providers: [
      provideRouter([]),
      { provide: LOCAL_STORAGE, useValue: new FakeStorage() },
      { provide: PREFERS_DARK_QUERY, useValue: new FakeMediaQuery(false) },
    ],
  });
}
