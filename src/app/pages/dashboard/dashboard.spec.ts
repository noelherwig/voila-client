import { render, screen } from '@testing-library/angular';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  it('should show the order analysis', async () => {
    await renderDashboard();

    expect(screen.getByLabelText('CSV-bestand kiezen')).toBeInTheDocument();
  });

  it('should not show a heading of its own', async () => {
    await renderDashboard();

    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });
});

async function renderDashboard() {
  await render(Dashboard);
}
