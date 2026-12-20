import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { NotFound } from './not-found';

describe('NotFound', () => {
  it('should render the not-found heading', async () => {
    await render(NotFound, { providers: [provideRouter([])] });

    expect(screen.getByRole('heading', { name: 'Pagina niet gevonden' })).toBeInTheDocument();
  });

  it('should link back to the home page', async () => {
    await render(NotFound, { providers: [provideRouter([])] });

    expect(screen.getByRole('link', { name: 'Naar de startpagina' })).toHaveAttribute('href', '/');
  });
});
