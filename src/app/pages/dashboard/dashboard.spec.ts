import { render, screen } from '@testing-library/angular';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  it('should render the app name as the main heading', async () => {
    await renderDashboard();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Voilà AI Dashboard');
  });

  it('should not show the tagline, because the logo shows it', async () => {
    await renderDashboard();

    expect(screen.queryByText('Voor de juiste zet.')).not.toBeInTheDocument();
  });

  it('should show the order analysis', async () => {
    await renderDashboard();

    expect(screen.getByRole('button', { name: 'CSV-bestand kiezen' })).toBeInTheDocument();
  });
});

async function renderDashboard() {
  await render(Dashboard);
}
