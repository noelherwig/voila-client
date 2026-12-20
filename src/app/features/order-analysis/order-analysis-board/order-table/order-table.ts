import { Component, computed, input } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmTableImports } from '@spartan-ng/helm/table';
import {
  createPaginatedRowModel,
  injectTable,
  rowPaginationFeature,
  tableFeatures,
} from '@tanstack/angular-table';
import { type Order } from '../../to-order-file-table';

const ORDERS_PER_PAGE = 10;

const ORDER_TABLE_FEATURES = tableFeatures({
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

/**
 * Shows the orders of the order file in a table, with 10 orders on each page. The table shows the
 * columns of the file as they are. The component keeps the page state of TanStack Table. See
 * ADR-0014.
 */
@Component({
  selector: 'app-order-table',
  imports: [HlmButton, HlmTableImports],
  templateUrl: './order-table.html',
})
export class OrderTable {
  readonly columnNames = input.required<readonly string[]>();
  readonly orders = input.required<readonly Order[]>();

  private readonly table = injectTable(() => ({
    features: ORDER_TABLE_FEATURES,
    columns: [],
    data: this.orders(),
    initialState: { pagination: { pageIndex: 0, pageSize: ORDERS_PER_PAGE } },
  }));

  protected readonly pageRows = computed(() => this.table.getRowModel().rows);
  protected readonly hasOrders = computed(() => this.orders().length > 0);
  protected readonly pageNumber = computed(() => this.table.atoms.pagination.get().pageIndex + 1);
  protected readonly pageCount = computed(() => this.table.getPageCount());
  protected readonly canShowPreviousPage = computed(() => this.table.getCanPreviousPage());
  protected readonly canShowNextPage = computed(() => this.table.getCanNextPage());

  protected showPreviousPage(): void {
    this.table.previousPage();
  }

  protected showNextPage(): void {
    this.table.nextPage();
  }
}
