import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { PREFERS_DARK_QUERY } from '@core/theme/theme-tokens';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { FakeStorage } from '@testing/fake-storage';
import { Login } from './login';

describe('Login', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = '';
  });

  it('should render "Inloggen" as the main heading', async () => {
    await renderLogin();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Inloggen');
  });

  it('should show the access code form', async () => {
    await renderLogin();

    expect(screen.getByLabelText('Toegangscode')).toBeInTheDocument();
  });

  it('should show the app logo', async () => {
    await renderLogin();

    expect(screen.getByRole('link', { name: 'Voilà AI Dashboard' })).toBeInTheDocument();
  });

  it('should show the theme toggle', async () => {
    await renderLogin();

    expect(screen.getByRole('button', { name: 'Thema wijzigen' })).toBeInTheDocument();
  });
});

async function renderLogin() {
  await render(Login, {
    providers: [
      provideRouter([]),
      { provide: LOCAL_STORAGE, useValue: new FakeStorage() },
      { provide: PREFERS_DARK_QUERY, useValue: new FakeMediaQuery(false) },
    ],
  });
}
