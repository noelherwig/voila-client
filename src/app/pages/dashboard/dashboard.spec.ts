import { render, screen } from '@testing-library/angular';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  it('should render the app name as the main heading', async () => {
    await render(Dashboard);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Voilà AI Dashboard');
  });

  it('should show the order analysis', async () => {
    await render(Dashboard);

    expect(screen.getByRole('button', { name: 'CSV-bestand kiezen' })).toBeInTheDocument();
  });
});
