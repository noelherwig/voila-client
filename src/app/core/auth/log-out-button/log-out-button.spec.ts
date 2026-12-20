import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeStorage } from '@testing/fake-storage';
import { ACCESS_CODE_STORAGE_KEY } from '../access-code-store';
import { LogOutButton } from './log-out-button';

describe('LogOutButton', () => {
  it('should show the button while an access code is saved', async () => {
    await renderButton({ storedAccessCode: 'obvious-fake-access-code' });

    expect(screen.getByRole('button', { name: 'Uitloggen' })).toBeInTheDocument();
  });

  it('should show no button while no access code is saved', async () => {
    await renderButton();

    expect(screen.queryByRole('button', { name: 'Uitloggen' })).not.toBeInTheDocument();
  });

  it('should remove the access code when the user logs out', async () => {
    const user = userEvent.setup();
    const { fakeStorage } = await renderButton({ storedAccessCode: 'obvious-fake-access-code' });

    await user.click(screen.getByRole('button', { name: 'Uitloggen' }));

    expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBeNull();
  });

  it('should open the login page when the user logs out', async () => {
    const user = userEvent.setup();
    const { navigateByUrlSpy } = await renderButton({
      storedAccessCode: 'obvious-fake-access-code',
    });

    await user.click(screen.getByRole('button', { name: 'Uitloggen' }));

    expect(navigateByUrlSpy).toHaveBeenCalledWith('/login');
  });
});

async function renderButton(options: { storedAccessCode?: string } = {}) {
  const fakeStorage = new FakeStorage(
    options.storedAccessCode ? { [ACCESS_CODE_STORAGE_KEY]: options.storedAccessCode } : {},
  );

  await render(LogOutButton, {
    providers: [provideRouter([]), { provide: LOCAL_STORAGE, useValue: fakeStorage }],
  });

  const navigateByUrlSpy = vi
    .spyOn(TestBed.inject(Router), 'navigateByUrl')
    .mockResolvedValue(true);

  return { fakeStorage, navigateByUrlSpy };
}
