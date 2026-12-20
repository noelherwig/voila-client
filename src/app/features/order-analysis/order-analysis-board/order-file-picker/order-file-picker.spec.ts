import { fireEvent, render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { OrderFilePicker } from './order-file-picker';

const DROP_HINT = 'Laat het CSV-bestand hier los.';

describe('OrderFilePicker', () => {
  describe('Empty state', () => {
    it('should give the picker a heading for screen readers', async () => {
      await renderPicker();

      expect(screen.getByRole('heading', { level: 2, name: 'CSV-bestand' })).toBeInTheDocument();
    });

    it('should show the empty state while no order file is selected', async () => {
      await renderPicker();

      expect(getDropArea()).toHaveTextContent(
        'Sleep het CSV-bestand met de orders hierheen, of kies het bestand.',
      );
    });

    it('should hide the empty state while an order file is selected', async () => {
      await renderPicker({ orderFileName: 'orders.csv' });

      expect(screen.queryByRole('group', { name: 'Nog geen CSV-bestand' })).not.toBeInTheDocument();
    });

    it('should open the file chooser when the user chooses the button', async () => {
      const user = userEvent.setup();
      await renderPicker();
      const fileInputClickSpy = vi.spyOn(getFileInput(), 'click');

      await user.click(screen.getByRole('button', { name: 'CSV-bestand kiezen' }));

      expect(fileInputClickSpy).toHaveBeenCalledOnce();
    });
  });

  describe('File selection', () => {
    it('should accept only CSV files in the file chooser', async () => {
      await renderPicker();

      expect(getFileInput()).toHaveAttribute('accept', '.csv');
    });

    it('should emit the file that the user selects', async () => {
      const user = userEvent.setup();
      const { orderFileSelectedSpy } = await renderPicker();
      const orderFile = createFile('orders.csv');

      await user.upload(getFileInput(), orderFile);

      expect(orderFileSelectedSpy).toHaveBeenCalledWith(orderFile);
    });

    it('should emit nothing when the user cancels the file chooser', async () => {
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

  describe('File drop', () => {
    it('should emit the file that the user drops', async () => {
      const { orderFileSelectedSpy } = await renderPicker();
      const orderFile = createFile('orders.csv');

      fireEvent.drop(getDropArea(), { dataTransfer: createDroppedFiles([orderFile]) });

      expect(orderFileSelectedSpy).toHaveBeenCalledWith(orderFile);
    });

    it('should emit only the first file when the user drops several files', async () => {
      const { orderFileSelectedSpy } = await renderPicker();
      const orderFile = createFile('orders.csv');

      fireEvent.drop(getDropArea(), {
        dataTransfer: createDroppedFiles([orderFile, createFile('other-orders.csv')]),
      });

      expect(orderFileSelectedSpy).toHaveBeenCalledExactlyOnceWith(orderFile);
    });

    it('should emit nothing for a drop without files', async () => {
      const { orderFileSelectedSpy } = await renderPicker();

      fireEvent.drop(getDropArea(), { dataTransfer: createDroppedFiles([]) });

      expect(orderFileSelectedSpy).not.toHaveBeenCalled();
    });

    it('should emit nothing for a drop without a data transfer', async () => {
      const { orderFileSelectedSpy } = await renderPicker();

      fireEvent.drop(getDropArea());

      expect(orderFileSelectedSpy).not.toHaveBeenCalled();
    });

    it('should stop the browser from opening the dropped file', async () => {
      await renderPicker();

      const isDropNotPrevented = fireEvent.drop(getDropArea(), {
        dataTransfer: createDroppedFiles([createFile('orders.csv')]),
      });

      expect(isDropNotPrevented).toBe(false);
    });

    it('should allow a drop while a file is over the empty state', async () => {
      await renderPicker();

      const isDragOverNotPrevented = fireEvent.dragOver(getDropArea());

      expect(isDragOverNotPrevented).toBe(false);
    });
  });

  describe('Drop hint', () => {
    it('should show the drop hint while a file is over the empty state', async () => {
      await renderPicker();

      fireEvent.dragEnter(getDropArea());

      expect(getDropArea()).toHaveTextContent(DROP_HINT);
    });

    it('should keep the drop hint while the file moves over the button', async () => {
      await renderPicker();
      const dropArea = getDropArea();
      fireEvent.dragEnter(dropArea);

      fireEvent.dragEnter(screen.getByRole('button', { name: 'CSV-bestand kiezen' }));
      fireEvent.dragLeave(dropArea);

      expect(getDropArea()).toHaveTextContent(DROP_HINT);
    });

    it('should hide the drop hint after the file leaves the empty state', async () => {
      await renderPicker();
      const dropArea = getDropArea();
      fireEvent.dragEnter(dropArea);

      fireEvent.dragLeave(dropArea);

      expect(getDropArea()).not.toHaveTextContent(DROP_HINT);
    });

    it('should hide the drop hint after a drop', async () => {
      await renderPicker();
      const dropArea = getDropArea();
      fireEvent.dragEnter(dropArea);
      fireEvent.dragEnter(screen.getByRole('button', { name: 'CSV-bestand kiezen' }));

      fireEvent.drop(dropArea, { dataTransfer: createDroppedFiles([]) });

      expect(getDropArea()).not.toHaveTextContent(DROP_HINT);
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

    it('should clear the file input after a removal', async () => {
      const user = userEvent.setup();
      await renderPicker({ orderFileName: 'orders.csv' });
      const fileInput = getFileInput();
      await user.upload(fileInput, createFile('orders.csv'));

      await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

      expect(fileInput.value).toBe('');
    });

    it('should move the focus to the button "CSV-bestand kiezen" after a removal', async () => {
      const user = userEvent.setup();
      const { fixture } = await render(OrderFilePicker, {
        inputs: { orderFileName: 'orders.csv', isOrderFileRejected: false },
        on: { orderFileRemoved: () => fixture.componentRef.setInput('orderFileName', null) },
      });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

      expect(screen.getByRole('button', { name: 'CSV-bestand kiezen' })).toHaveFocus();
    });

    it('should keep the focus when the order file stays after a removal', async () => {
      const user = userEvent.setup();
      await renderPicker({ orderFileName: 'orders.csv' });
      const removeButton = screen.getByRole('button', { name: 'CSV-bestand verwijderen' });

      await user.click(removeButton);

      expect(removeButton).toHaveFocus();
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

function getDropArea(): HTMLElement {
  return screen.getByRole('group', { name: 'Nog geen CSV-bestand' });
}

function getFileInput(): HTMLInputElement {
  return screen.getByTestId('order-file-input');
}

function createFile(fileName: string): File {
  return new File(['vestiging,vervoerder\n'], fileName, { type: 'text/csv' });
}

function createDroppedFiles(droppedFiles: File[]) {
  return {
    files: { length: droppedFiles.length, item: (index: number) => droppedFiles[index] ?? null },
  };
}
