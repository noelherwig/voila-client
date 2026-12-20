import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { OrderFilePicker } from './order-file-picker';

describe('OrderFilePicker', () => {
  describe('File selection', () => {
    it('should show a button to choose the order file', async () => {
      await renderPicker();

      expect(screen.getByRole('button', { name: 'CSV-bestand kiezen' })).toBeInTheDocument();
    });

    it('should open the file dialog when the user clicks the button', async () => {
      const user = userEvent.setup();
      await renderPicker();
      const fileInputClickSpy = vi.spyOn(getFileInput(), 'click');

      await user.click(screen.getByRole('button', { name: 'CSV-bestand kiezen' }));

      expect(fileInputClickSpy).toHaveBeenCalledOnce();
    });

    it('should emit the file that the user selects', async () => {
      const user = userEvent.setup();
      const { orderFileSelectedSpy } = await renderPicker();
      const orderFile = createFile('orders.csv');

      await user.upload(getFileInput(), orderFile);

      expect(orderFileSelectedSpy).toHaveBeenCalledWith(orderFile);
    });

    it('should emit the same file again after a second selection', async () => {
      const user = userEvent.setup();
      const { orderFileSelectedSpy } = await renderPicker();
      const orderFile = createFile('orders.csv');
      await user.upload(getFileInput(), orderFile);

      await user.upload(getFileInput(), orderFile);

      expect(orderFileSelectedSpy).toHaveBeenCalledTimes(2);
    });

    it('should emit nothing when the user cancels the file dialog', async () => {
      const user = userEvent.setup();
      const { orderFileSelectedSpy } = await renderPicker();

      await user.upload(getFileInput(), []);

      expect(orderFileSelectedSpy).not.toHaveBeenCalled();
    });

    it('should emit nothing for a change without a file list', async () => {
      const { orderFileSelectedSpy } = await renderPicker();
      const fileInput = getFileInput();
      Object.defineProperty(fileInput, 'files', { value: null });

      fileInput.dispatchEvent(new Event('change'));

      expect(orderFileSelectedSpy).not.toHaveBeenCalled();
    });
  });

  describe('Selected order file', () => {
    it('should show the name of the order file', async () => {
      await renderPicker({ orderFileName: 'orders.csv' });

      expect(screen.getByRole('group', { name: 'Gekozen CSV-bestand' })).toHaveTextContent(
        'orders.csv',
      );
    });

    it('should show no order file without a name', async () => {
      await renderPicker();

      expect(screen.queryByRole('group', { name: 'Gekozen CSV-bestand' })).not.toBeInTheDocument();
    });

    it('should emit a removal when the user removes the order file', async () => {
      const user = userEvent.setup();
      const { orderFileRemovedSpy } = await renderPicker({ orderFileName: 'orders.csv' });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

      expect(orderFileRemovedSpy).toHaveBeenCalledOnce();
    });

    it('should move the focus to the choose button after a removal', async () => {
      const user = userEvent.setup();
      await renderPicker({ orderFileName: 'orders.csv' });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

      expect(screen.getByRole('button', { name: 'CSV-bestand kiezen' })).toHaveFocus();
    });
  });

  describe('Rejected file', () => {
    it('should show a message when the file is rejected', async () => {
      await renderPicker({ isOrderFileRejected: true });

      expect(screen.getByRole('alert')).toHaveTextContent('Kies een CSV-bestand.');
    });

    it('should show no message when the file is not rejected', async () => {
      await renderPicker();

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });
});

async function renderPicker(
  inputs: { orderFileName?: string | null; isOrderFileRejected?: boolean } = {},
) {
  const orderFileSelectedSpy = vi.fn();
  const orderFileRemovedSpy = vi.fn();

  await render(OrderFilePicker, {
    inputs: {
      orderFileName: inputs.orderFileName ?? null,
      isOrderFileRejected: inputs.isOrderFileRejected ?? false,
    },
    on: { orderFileSelected: orderFileSelectedSpy, orderFileRemoved: orderFileRemovedSpy },
  });

  return { orderFileSelectedSpy, orderFileRemovedSpy };
}

function getFileInput(): HTMLInputElement {
  return screen.getByLabelText('CSV-bestand');
}

function createFile(fileName: string): File {
  return new File(['vestiging,vervoerder\n'], fileName, { type: 'text/csv' });
}
