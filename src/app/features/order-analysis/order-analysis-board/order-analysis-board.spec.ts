import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { OrderAnalysisBoard } from './order-analysis-board';

describe('OrderAnalysisBoard', () => {
  it('should show the name of the selected order file', async () => {
    const user = userEvent.setup();
    await render(OrderAnalysisBoard);

    await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));

    expect(screen.getByRole('group', { name: 'Gekozen CSV-bestand' })).toHaveTextContent(
      'orders.csv',
    );
  });

  it('should hide the order file after the user removes it', async () => {
    const user = userEvent.setup();
    await render(OrderAnalysisBoard);
    await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));

    await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

    expect(screen.queryByRole('group', { name: 'Gekozen CSV-bestand' })).not.toBeInTheDocument();
  });

  it('should show a message for a file that is not a CSV file', async () => {
    // The user can choose "All files" in the file dialog. The browser then ignores "accept".
    const user = userEvent.setup({ applyAccept: false });
    await render(OrderAnalysisBoard);

    await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.xlsx'));

    expect(screen.getByRole('alert')).toHaveTextContent('Kies een CSV-bestand.');
  });
});

function createFile(fileName: string): File {
  return new File(['vestiging,vervoerder\n'], fileName, { type: 'text/csv' });
}
