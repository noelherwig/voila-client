import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeStorage } from '@testing/fake-storage';
import { ACCESS_CODE_STORAGE_KEY, AccessCodeStore } from '../access-code-store';
import { AccessCodeForm } from './access-code-form';

const EMPTY_ACCESS_CODE_MESSAGE = 'Vul de toegangscode in.';
const WRONG_ACCESS_CODE_MESSAGE = 'De toegangscode is onjuist. Log opnieuw in.';

describe('AccessCodeForm', () => {
  describe('Access code field', () => {
    it('should hide the access code while the user types it', async () => {
      await renderForm();

      expect(getAccessCodeField()).toHaveAttribute('type', 'password');
    });

    it('should mark the access code field as required', async () => {
      await renderForm();

      expect(getAccessCodeField()).toBeRequired();
    });

    it('should tell the user that the browser keeps the access code', async () => {
      await renderForm();

      expect(getAccessCodeField()).toHaveAccessibleDescription(
        'De app bewaart de code in deze browser.',
      );
    });

    it('should move the focus to the field', async () => {
      await renderForm();

      expect(getAccessCodeField()).toHaveFocus();
    });

    it('should show no message before the user logs in', async () => {
      await renderForm();

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('Login', () => {
    it('should save the access code when the user logs in', async () => {
      const user = userEvent.setup();
      const { fakeStorage } = await renderForm();
      await user.type(getAccessCodeField(), 'obvious-fake-access-code');

      await user.click(screen.getByRole('button', { name: 'Inloggen' }));

      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBe('obvious-fake-access-code');
    });

    it('should open the dashboard after the login', async () => {
      const user = userEvent.setup();
      const { navigateByUrlSpy } = await renderForm();
      await user.type(getAccessCodeField(), 'obvious-fake-access-code');

      await user.click(screen.getByRole('button', { name: 'Inloggen' }));

      expect(navigateByUrlSpy).toHaveBeenCalledWith('/');
    });

    it('should log in with the Enter key', async () => {
      const user = userEvent.setup();
      const { fakeStorage } = await renderForm();

      await user.type(getAccessCodeField(), 'obvious-fake-access-code{Enter}');

      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBe('obvious-fake-access-code');
    });

    it('should remove the spaces around the access code', async () => {
      const user = userEvent.setup();
      const { fakeStorage } = await renderForm();

      await user.type(getAccessCodeField(), '  obvious-fake-access-code  {Enter}');

      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBe('obvious-fake-access-code');
    });
  });

  describe('Empty access code', () => {
    it('should show a message and not log in for an empty access code', async () => {
      const user = userEvent.setup();
      const { fakeStorage, navigateByUrlSpy } = await renderForm();

      await user.click(screen.getByRole('button', { name: 'Inloggen' }));

      expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_ACCESS_CODE_MESSAGE);
      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBeNull();
      expect(navigateByUrlSpy).not.toHaveBeenCalled();
    });

    it('should show a message and not log in for an access code of only spaces', async () => {
      const user = userEvent.setup();
      const { fakeStorage, navigateByUrlSpy } = await renderForm();

      await user.type(getAccessCodeField(), '   {Enter}');

      expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_ACCESS_CODE_MESSAGE);
      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBeNull();
      expect(navigateByUrlSpy).not.toHaveBeenCalled();
    });

    it('should mark the field as invalid and describe it with the message', async () => {
      const user = userEvent.setup();
      await renderForm();

      await user.click(screen.getByRole('button', { name: 'Inloggen' }));

      expect(getAccessCodeField()).toHaveAttribute('aria-invalid', 'true');
      expect(getAccessCodeField()).toHaveAccessibleDescription(/Vul de toegangscode in\./);
    });

    it('should move the focus back to the field after an empty login', async () => {
      const user = userEvent.setup();
      await renderForm();

      await user.click(screen.getByRole('button', { name: 'Inloggen' }));

      expect(getAccessCodeField()).toHaveFocus();
    });

    it('should show the message when the empty field loses the focus', async () => {
      const user = userEvent.setup();
      await renderForm();

      await user.tab();

      expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_ACCESS_CODE_MESSAGE);
    });

    it('should remove the message when the user types an access code', async () => {
      const user = userEvent.setup();
      await renderForm();
      await user.click(screen.getByRole('button', { name: 'Inloggen' }));

      await user.type(getAccessCodeField(), 'obvious-fake-access-code');

      expect(screen.queryByText(EMPTY_ACCESS_CODE_MESSAGE)).not.toBeInTheDocument();
    });
  });

  describe('Rejected access code', () => {
    it('should show a message when the server rejected the access code', async () => {
      await renderForm({ isAccessCodeRejected: true });

      expect(screen.getByRole('alert')).toHaveTextContent(WRONG_ACCESS_CODE_MESSAGE);
    });

    it('should hide the message after the user logs in again', async () => {
      const user = userEvent.setup();
      await renderForm({ isAccessCodeRejected: true });

      await user.type(getAccessCodeField(), 'obvious-fake-access-code{Enter}');

      expect(screen.queryByText(WRONG_ACCESS_CODE_MESSAGE)).not.toBeInTheDocument();
    });
  });
});

async function renderForm(options: { isAccessCodeRejected?: boolean } = {}) {
  const fakeStorage = new FakeStorage();

  await render(AccessCodeForm, {
    providers: [provideRouter([]), { provide: LOCAL_STORAGE, useValue: fakeStorage }],
    configureTestBed: (testBed) => {
      if (options.isAccessCodeRejected) {
        testBed.inject(AccessCodeStore).rejectAccessCode();
      }
    },
  });

  const navigateByUrlSpy = vi
    .spyOn(TestBed.inject(Router), 'navigateByUrl')
    .mockResolvedValue(true);

  return { fakeStorage, navigateByUrlSpy };
}

function getAccessCodeField(): HTMLInputElement {
  return screen.getByLabelText('Toegangscode');
}
