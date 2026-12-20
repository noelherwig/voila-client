import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { render, screen } from '@testing-library/angular';
import { FakeStorage } from '@testing/fake-storage';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  it('should render the app name as the main heading', async () => {
    await renderDashboard();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Voilà AI Dashboard');
  });

  it('should show the order analysis', async () => {
    await renderDashboard();

    expect(screen.getByLabelText('Typ de toegangscode')).toBeInTheDocument();
  });
});

async function renderDashboard() {
  await render(Dashboard, {
    providers: [{ provide: LOCAL_STORAGE, useValue: new FakeStorage() }],
  });
}
