import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { AccessCodeForm } from './access-code-form';

const EMPTY_ACCESS_CODE_MESSAGE = 'Vul de toegangscode in.';
const WRONG_ACCESS_CODE_MESSAGE = 'De toegangscode is onjuist.';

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

    it('should show no message before the user saves', async () => {
      await renderForm();

      expect(screen.queryByText(EMPTY_ACCESS_CODE_MESSAGE)).not.toBeInTheDocument();
    });
  });

  describe('Saved access code', () => {
    it('should emit the access code that the user saves', async () => {
      const user = userEvent.setup();
      const { accessCodeSavedSpy } = await renderForm();
      await user.type(getAccessCodeField(), 'obvious-fake-access-code');

      await user.click(screen.getByRole('button', { name: 'Opslaan' }));

      expect(accessCodeSavedSpy).toHaveBeenCalledWith('obvious-fake-access-code');
    });

    it('should save the access code with the Enter key', async () => {
      const user = userEvent.setup();
      const { accessCodeSavedSpy } = await renderForm();

      await user.type(getAccessCodeField(), 'obvious-fake-access-code{Enter}');

      expect(accessCodeSavedSpy).toHaveBeenCalledWith('obvious-fake-access-code');
    });

    it('should remove the spaces around the access code', async () => {
      const user = userEvent.setup();
      const { accessCodeSavedSpy } = await renderForm();

      await user.type(getAccessCodeField(), '  obvious-fake-access-code  {Enter}');

      expect(accessCodeSavedSpy).toHaveBeenCalledWith('obvious-fake-access-code');
    });
  });

  describe('Empty access code', () => {
    it('should show a message and emit nothing for an empty access code', async () => {
      const user = userEvent.setup();
      const { accessCodeSavedSpy } = await renderForm();

      await user.click(screen.getByRole('button', { name: 'Opslaan' }));

      expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_ACCESS_CODE_MESSAGE);
      expect(accessCodeSavedSpy).not.toHaveBeenCalled();
    });

    it('should show a message and emit nothing for an access code of only spaces', async () => {
      const user = userEvent.setup();
      const { accessCodeSavedSpy } = await renderForm();

      await user.type(getAccessCodeField(), '   {Enter}');

      expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_ACCESS_CODE_MESSAGE);
      expect(accessCodeSavedSpy).not.toHaveBeenCalled();
    });

    it('should mark the field as invalid and describe it with the message', async () => {
      const user = userEvent.setup();
      await renderForm();

      await user.click(screen.getByRole('button', { name: 'Opslaan' }));

      expect(getAccessCodeField()).toHaveAttribute('aria-invalid', 'true');
      expect(getAccessCodeField()).toHaveAccessibleDescription(/Vul de toegangscode in\./);
    });

    it('should move the focus to the field after an empty save', async () => {
      const user = userEvent.setup();
      await renderForm();

      await user.click(screen.getByRole('button', { name: 'Opslaan' }));

      expect(getAccessCodeField()).toHaveFocus();
    });

    it('should show the message when the empty field loses the focus', async () => {
      const user = userEvent.setup();
      await renderForm({ hasAccessCode: true });

      await user.tab();

      expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_ACCESS_CODE_MESSAGE);
    });

    it('should remove the message when the user types an access code', async () => {
      const user = userEvent.setup();
      await renderForm();
      await user.click(screen.getByRole('button', { name: 'Opslaan' }));

      await user.type(getAccessCodeField(), 'obvious-fake-access-code');

      expect(screen.queryByText(EMPTY_ACCESS_CODE_MESSAGE)).not.toBeInTheDocument();
    });
  });

  describe('Change of the access code', () => {
    it('should show no cancel button on the first visit', async () => {
      await renderForm();

      expect(screen.queryByRole('button', { name: 'Annuleren' })).not.toBeInTheDocument();
    });

    it('should emit a cancel when the user cancels the change', async () => {
      const user = userEvent.setup();
      const { changeCancelledSpy } = await renderForm({ hasAccessCode: true });

      await user.click(screen.getByRole('button', { name: 'Annuleren' }));

      expect(changeCancelledSpy).toHaveBeenCalledOnce();
    });

    it('should move the focus to the field when the user changes the access code', async () => {
      await renderForm({ hasAccessCode: true });

      expect(getAccessCodeField()).toHaveFocus();
    });

    it('should not move the focus to the field on the first visit', async () => {
      await renderForm();

      expect(getAccessCodeField()).not.toHaveFocus();
    });
  });

  describe('Rejected access code', () => {
    it('should show no message about a wrong access code by default', async () => {
      await renderForm();

      expect(screen.queryByText(WRONG_ACCESS_CODE_MESSAGE)).not.toBeInTheDocument();
    });

    it('should show a message when the server rejected the access code', async () => {
      await renderForm({ isAccessCodeRejected: true });

      expect(screen.getByRole('alert')).toHaveTextContent(WRONG_ACCESS_CODE_MESSAGE);
    });

    it('should move the focus to the field when the server rejected the access code', async () => {
      await renderForm({ isAccessCodeRejected: true });

      expect(getAccessCodeField()).toHaveFocus();
    });
  });
});

async function renderForm(
  inputs: { hasAccessCode?: boolean; isAccessCodeRejected?: boolean } = {},
) {
  const accessCodeSavedSpy = vi.fn();
  const changeCancelledSpy = vi.fn();

  await render(AccessCodeForm, {
    inputs: {
      hasAccessCode: inputs.hasAccessCode ?? false,
      isAccessCodeRejected: inputs.isAccessCodeRejected ?? false,
    },
    on: { accessCodeSaved: accessCodeSavedSpy, changeCancelled: changeCancelledSpy },
  });

  return { accessCodeSavedSpy, changeCancelledSpy };
}

function getAccessCodeField(): HTMLInputElement {
  return screen.getByLabelText('Typ de toegangscode');
}
