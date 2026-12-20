import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { NotFound } from './not-found';

describe('NotFound', () => {
  it('should render the not-found heading as the main heading', async () => {
    await render(NotFound, { providers: [provideRouter([])] });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Pagina niet gevonden' }),
    ).toBeInTheDocument();
  });

  it('should tell the user to check the address', async () => {
    await render(NotFound, { providers: [provideRouter([])] });

    expect(
      screen.getByText(
        'Deze pagina bestaat niet. Controleer het adres of ga terug naar de startpagina.',
      ),
    ).toBeInTheDocument();
  });

  it('should link back to the dashboard', async () => {
    await render(NotFound, { providers: [provideRouter([])] });

    expect(screen.getByRole('link', { name: 'Naar de startpagina' })).toHaveAttribute('href', '/');
  });
});
