import { render, screen } from '@testing-library/angular';
import { Home } from './home';

describe('Home', () => {
  it('should render the app name as the main heading', async () => {
    await render(Home);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Angular Spartan Template');
  });
});
