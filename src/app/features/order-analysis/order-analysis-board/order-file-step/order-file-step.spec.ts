import { type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HlmSheet } from '@spartan-ng/helm/sheet';
import { render, screen, waitFor, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { type OrderCounts, type OrderFileTable } from '../../conversation';
import { OrderFileStep } from './order-file-step';

const ORDER_COUNTS: OrderCounts = { orderCount: 112, deliveredOrderCount: 100, openOrderCount: 12 };
const ORDER_FILE_TABLE: OrderFileTable = {
  columnNames: ['order_id', 'werkelijke_leverdatum'],
  orders: [['ORD-1001', '2026-09-01']],
};

describe('OrderFileStep', () => {
  describe('Order file', () => {
    it('should show the name of the order file', async () => {
      await renderOrderFileStep();

      expect(getSelectedOrderFile()).toHaveTextContent('orders.csv');
    });

    it('should show the order counts', async () => {
      await renderOrderFileStep();

      expect(getSelectedOrderFile()).toHaveTextContent('112 orders · 100 geleverd · 12 open');
    });

    it('should show one order in the singular', async () => {
      await renderOrderFileStep({
        orderCounts: { orderCount: 1, deliveredOrderCount: 1, openOrderCount: 0 },
      });

      expect(getSelectedOrderFile()).toHaveTextContent('1 order · 1 geleverd · 0 open');
    });

    it('should show a message for an order file without orders', async () => {
      await renderOrderFileStep({
        orderCounts: { orderCount: 0, deliveredOrderCount: 0, openOrderCount: 0 },
      });

      expect(getSelectedOrderFile()).toHaveTextContent('Geen orders in dit bestand');
    });

    it('should show no order counts while the order file loads', async () => {
      await renderOrderFileStep({ orderCounts: null });

      expect(getSelectedOrderFile()).not.toHaveTextContent(/geleverd|Geen orders/);
    });
  });

  describe('Orders panel', () => {
    it('should open the panel "Orders" with the table of the orders', async () => {
      const user = userEvent.setup();
      await renderOrderFileStep();

      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));

      const ordersPanel = await screen.findByRole('dialog', { name: 'Orders' });

      expect(within(ordersPanel).getByRole('table', { name: 'Orders' })).toHaveTextContent(
        'ORD-1001',
      );
    });

    it('should show no table in the panel while the order file loads', async () => {
      const user = userEvent.setup();
      await renderOrderFileStep({ orderFileTable: null });

      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));
      const ordersPanel = await screen.findByRole('dialog', { name: 'Orders' });

      expect(within(ordersPanel).queryByRole('table', { name: 'Orders' })).not.toBeInTheDocument();
    });

    it('should show no table before the panel opens', async () => {
      await renderOrderFileStep();

      expect(screen.queryByRole('table', { name: 'Orders' })).not.toBeInTheDocument();
    });

    it('should open the panel from the right on a wide screen', async () => {
      const user = userEvent.setup();
      const { fixture } = await renderOrderFileStep({ sheetSide: 'right' });

      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));
      await screen.findByRole('dialog', { name: 'Orders' });

      expect(getOrdersSheet(fixture).sideState()).toBe('right');
    });

    it('should open the panel from the bottom on a narrow screen', async () => {
      const user = userEvent.setup();
      const { fixture } = await renderOrderFileStep({ sheetSide: 'bottom' });

      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));
      await screen.findByRole('dialog', { name: 'Orders' });

      expect(getOrdersSheet(fixture).sideState()).toBe('bottom');
    });

    it('should close the panel with the button "Sluiten"', async () => {
      const user = userEvent.setup();
      await renderOrderFileStep();
      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));
      const ordersPanel = await screen.findByRole('dialog', { name: 'Orders' });

      await user.click(within(ordersPanel).getByRole('button', { name: 'Sluiten' }));

      await waitFor(() => {
        expect(screen.queryByRole('dialog', { name: 'Orders' })).not.toBeInTheDocument();
      });
    });

    it('should move the focus back to "Orders bekijken" after the panel closes', async () => {
      const user = userEvent.setup();
      await renderOrderFileStep();
      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));
      await screen.findByRole('dialog', { name: 'Orders' });

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Orders bekijken' })).toHaveFocus();
      });
    });
  });

  describe('Removal without questions', () => {
    it('should emit a removal at once', async () => {
      const user = userEvent.setup();
      const { orderFileRemovedSpy } = await renderOrderFileStep({ hasQuestions: false });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));

      expect(orderFileRemovedSpy).toHaveBeenCalledOnce();
    });

    it('should not ask first', async () => {
      const user = userEvent.setup();
      await renderOrderFileStep({ hasQuestions: false });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));

      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
  });

  describe('Removal with questions', () => {
    it('should ask first', async () => {
      const user = userEvent.setup();
      await renderOrderFileStep({ hasQuestions: true });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));

      expect(
        await screen.findByRole('alertdialog', { name: 'CSV-bestand sluiten?' }),
      ).toHaveTextContent(
        'De vragen en antwoorden over orders.csv verdwijnen. Het bestand blijft op je computer staan.',
      );
    });

    it('should emit no removal while the dialog is open', async () => {
      const user = userEvent.setup();
      const { orderFileRemovedSpy } = await renderOrderFileStep({ hasQuestions: true });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));
      await screen.findByRole('alertdialog');

      expect(orderFileRemovedSpy).not.toHaveBeenCalled();
    });

    it('should emit no removal after "Annuleren"', async () => {
      const user = userEvent.setup();
      const { orderFileRemovedSpy } = await renderOrderFileStep({ hasQuestions: true });
      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));
      const removeDialog = await screen.findByRole('alertdialog');

      await user.click(within(removeDialog).getByRole('button', { name: 'Annuleren' }));

      await waitFor(() => {
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
      });

      expect(orderFileRemovedSpy).not.toHaveBeenCalled();
    });

    it('should emit a removal after "Sluiten"', async () => {
      const user = userEvent.setup();
      const { orderFileRemovedSpy } = await renderOrderFileStep({ hasQuestions: true });
      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));
      const removeDialog = await screen.findByRole('alertdialog');

      await user.click(within(removeDialog).getByRole('button', { name: 'Sluiten' }));

      await waitFor(() => {
        expect(orderFileRemovedSpy).toHaveBeenCalledOnce();
      });
    });
  });
});

async function renderOrderFileStep(
  inputs: {
    orderCounts?: OrderCounts | null;
    orderFileTable?: OrderFileTable | null;
    hasQuestions?: boolean;
    sheetSide?: 'right' | 'bottom';
  } = {},
) {
  const orderFileRemovedSpy = vi.fn();

  const { fixture } = await render(OrderFileStep, {
    inputs: {
      orderFileName: 'orders.csv',
      orderCounts: inputs.orderCounts === undefined ? ORDER_COUNTS : inputs.orderCounts,
      orderFileTable:
        inputs.orderFileTable === undefined ? ORDER_FILE_TABLE : inputs.orderFileTable,
      hasQuestions: inputs.hasQuestions ?? false,
      sheetSide: inputs.sheetSide ?? 'right',
    },
    on: { orderFileRemoved: orderFileRemovedSpy },
  });

  return { fixture, orderFileRemovedSpy };
}

// The side only changes the layout, which jsdom does not have. The sheet gives its side to the
// panel as the attribute data-side.
function getOrdersSheet(fixture: ComponentFixture<OrderFileStep>): HlmSheet {
  return fixture.debugElement.query(By.directive(HlmSheet)).injector.get(HlmSheet);
}

function getSelectedOrderFile(): HTMLElement {
  return screen.getByRole('group', { name: 'Gekozen CSV-bestand' });
}
