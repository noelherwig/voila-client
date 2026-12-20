import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { type Order } from '../../to-order-file-table';
import { OrderTable } from './order-table';

const COLUMN_NAMES = ['order_id', 'vestiging', 'werkelijke_leverdatum'];
const ORDERS: Order[] = Array.from({ length: 23 }, (_order, orderIndex) => [
  `ORD-${String(1001 + orderIndex)}`,
  'Utrecht',
  '2026-09-01',
]);

describe('OrderTable', () => {
  describe('Table', () => {
    it('should show the table "Orders in het bestand" with the column names as headers', async () => {
      await renderOrderTable(ORDERS);

      expect(getOrderTable()).toBeInTheDocument();
      expect(
        within(getOrderTable())
          .getAllByRole('columnheader')
          .map((columnHeader) => columnHeader.textContent.trim()),
      ).toEqual(COLUMN_NAMES);
    });

    it('should show each cell of an order', async () => {
      await renderOrderTable([['ORD-1112', 'Utrecht', '']]);

      expect(getCellTexts(getOrderRows()[0])).toEqual(['ORD-1112', 'Utrecht', '']);
    });
  });

  describe('Pages', () => {
    it('should show the first 10 orders on the first page', async () => {
      await renderOrderTable(ORDERS);

      expect(getOrderRows()).toHaveLength(10);
      expect(getFirstOrderId()).toBe('ORD-1001');
      expect(screen.getByText('Pagina 1 van 3')).toBeInTheDocument();
    });

    it('should show the next 10 orders after "Volgende"', async () => {
      await renderOrderTable(ORDERS);

      await userEvent.click(screen.getByRole('button', { name: 'Volgende' }));

      expect(getFirstOrderId()).toBe('ORD-1011');
      expect(screen.getByText('Pagina 2 van 3')).toBeInTheDocument();
    });

    it('should show the remaining orders on the last page', async () => {
      await renderOrderTable(ORDERS);

      await userEvent.click(screen.getByRole('button', { name: 'Volgende' }));
      await userEvent.click(screen.getByRole('button', { name: 'Volgende' }));

      expect(getOrderRows()).toHaveLength(3);
      expect(getFirstOrderId()).toBe('ORD-1021');
      expect(screen.getByRole('button', { name: 'Volgende' })).toBeDisabled();
    });

    it('should show the earlier orders again after "Vorige"', async () => {
      await renderOrderTable(ORDERS);
      await userEvent.click(screen.getByRole('button', { name: 'Volgende' }));

      await userEvent.click(screen.getByRole('button', { name: 'Vorige' }));

      expect(getFirstOrderId()).toBe('ORD-1001');
      expect(screen.getByText('Pagina 1 van 3')).toBeInTheDocument();
    });

    it('should disable "Eerste" and "Vorige" on the first page', async () => {
      await renderOrderTable(ORDERS);

      expect(screen.getByRole('button', { name: 'Eerste' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Vorige' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Volgende' })).toBeEnabled();
      expect(screen.getByRole('button', { name: 'Laatste' })).toBeEnabled();
    });

    it('should show the last page after "Laatste"', async () => {
      await renderOrderTable(ORDERS);

      await userEvent.click(screen.getByRole('button', { name: 'Laatste' }));

      expect(getFirstOrderId()).toBe('ORD-1021');
      expect(screen.getByText('Pagina 3 van 3')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Laatste' })).toBeDisabled();
    });

    it('should show the first page after "Eerste"', async () => {
      await renderOrderTable(ORDERS);
      await userEvent.click(screen.getByRole('button', { name: 'Laatste' }));

      await userEvent.click(screen.getByRole('button', { name: 'Eerste' }));

      expect(getFirstOrderId()).toBe('ORD-1001');
      expect(screen.getByText('Pagina 1 van 3')).toBeInTheDocument();
    });

    it('should put the page buttons in the group "Pagina\'s"', async () => {
      await renderOrderTable(ORDERS);

      expect(
        within(screen.getByRole('group', { name: "Pagina's" })).getAllByRole('button'),
      ).toHaveLength(4);
    });

    it('should show the first page again for the orders of a new order file', async () => {
      const { fixture } = await renderOrderTable(ORDERS);
      await userEvent.click(screen.getByRole('button', { name: 'Volgende' }));

      fixture.componentRef.setInput('orders', ORDERS.slice(0, 15));
      await fixture.whenStable();

      expect(getFirstOrderId()).toBe('ORD-1001');
      expect(screen.getByText('Pagina 1 van 2')).toBeInTheDocument();
    });
  });

  describe('Order count', () => {
    it('should show the number of orders in the file', async () => {
      await renderOrderTable(ORDERS);

      expect(screen.getByText('23 orders')).toBeInTheDocument();
    });

    it('should show "1 order" for a file with one order', async () => {
      await renderOrderTable(ORDERS.slice(0, 1));

      expect(screen.getByText('1 order')).toBeInTheDocument();
    });
  });

  describe('No orders', () => {
    it('should show "Geen orders in dit bestand" for a file without orders', async () => {
      await renderOrderTable([]);

      expect(
        within(getOrderTable()).getByRole('cell', { name: 'Geen orders in dit bestand' }),
      ).toBeInTheDocument();
    });

    it('should show no page buttons and no order count for a file without orders', async () => {
      await renderOrderTable([]);

      expect(screen.queryByRole('group', { name: "Pagina's" })).not.toBeInTheDocument();
      expect(screen.queryByText(/^Pagina \d/)).not.toBeInTheDocument();
      expect(screen.queryByText(/orders?$/)).not.toBeInTheDocument();
    });
  });
});

async function renderOrderTable(orders: readonly Order[]) {
  return render(OrderTable, { inputs: { columnNames: COLUMN_NAMES, orders } });
}

function getOrderTable(): HTMLElement {
  return screen.getByRole('table', { name: 'Orders in het bestand' });
}

function getOrderRows(): HTMLElement[] {
  return within(getOrderTable())
    .getAllByRole('row')
    .filter((row) => within(row).queryAllByRole('cell').length > 0);
}

function getCellTexts(orderRow: HTMLElement | undefined): string[] {
  return orderRow === undefined
    ? []
    : within(orderRow)
        .getAllByRole('cell')
        .map((cell) => cell.textContent.trim());
}

function getFirstOrderId(): string | undefined {
  return getCellTexts(getOrderRows()[0])[0];
}
