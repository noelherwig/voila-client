import { Component, computed, input, output, viewChild } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTable, lucideX } from '@ng-icons/lucide';
import { type HlmAlertDialog, HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { type OrderCounts, type OrderFileTable } from '../../conversation';
import { OrderTable } from './order-table/order-table';

/**
 * The first step of the conversation: the order file with its order counts. The button "Orders
 * bekijken" shows the orders in a panel. Before a removal that also removes questions, an alert
 * dialog asks first.
 */
@Component({
  selector: 'app-order-file-step',
  imports: [NgIcon, HlmAlertDialogImports, HlmButton, HlmSheetImports, OrderTable],
  providers: [provideIcons({ lucideTable, lucideX })],
  templateUrl: './order-file-step.html',
})
export class OrderFileStep {
  readonly orderFileName = input.required<string>();
  readonly orderCounts = input.required<OrderCounts | null>();
  readonly orderFileTable = input.required<OrderFileTable | null>();
  readonly hasQuestions = input.required<boolean>();
  readonly sheetSide = input.required<'right' | 'bottom'>();

  readonly orderFileRemoved = output();

  private readonly removeDialog = viewChild.required<HlmAlertDialog>('removeDialog');

  // TODO: Let the server calculate the order counts. `Conversation` calculates them now.
  protected readonly orderCountsText = computed(() => {
    const orderCounts = this.orderCounts();

    if (orderCounts === null) {
      return null;
    }

    const { orderCount, deliveredOrderCount, openOrderCount } = orderCounts;

    if (orderCount === 0) {
      return 'Geen orders in dit bestand';
    }

    const ordersText = orderCount === 1 ? '1 order' : `${String(orderCount)} orders`;
    return `${ordersText} · ${String(deliveredOrderCount)} geleverd · ${String(openOrderCount)} open`;
  });

  protected removeOrderFile(): void {
    if (this.hasQuestions()) {
      this.removeDialog().open();
      return;
    }

    this.orderFileRemoved.emit();
  }
}
