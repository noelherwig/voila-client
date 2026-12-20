import { render, screen } from '@testing-library/angular';
import { App } from './app';
import { appConfig } from './app.config';

// Integration tests: the real app with its real providers and router. The tests run in a real
// browser (Vitest browser mode).

describe('App routes', () => {
  it('should show the home page at the root URL', async () => {
    await renderApp('/');

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Angular Spartan Template',
    );
  });

  it('should show the not-found page for an unknown route', async () => {
    await renderApp('/does-not-exist');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

async function renderApp(url: string) {
  const view = await render(App, { providers: appConfig.providers });
  await view.navigate(url);
  return view;
}
