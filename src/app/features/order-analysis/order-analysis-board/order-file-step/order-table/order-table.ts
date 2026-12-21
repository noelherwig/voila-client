import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChevronLeft,
  lucideChevronRight,
  lucideChevronsLeft,
  lucideChevronsRight,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmTableImports } from '@spartan-ng/helm/table';
import {
  createPaginatedRowModel,
  injectTable,
  rowPaginationFeature,
  tableFeatures,
} from '@tanstack/angular-table';
import { type Order } from '../../../conversation';

const ORDERS_PER_PAGE = 10;

/** The Dutch names of the columns of the brief. A different column gets a tidy name. */
const COLUMN_LABELS: Readonly<Record<string, string>> = {
  order_id: 'Order ID',
  vestiging: 'Vestiging',
  vervoerder: 'Vervoerder',
  beloofde_leverdatum: 'Beloofde leverdatum',
  werkelijke_leverdatum: 'Werkelijke leverdatum',
};

const DATE_COLUMN_NAMES: ReadonlySet<string> = new Set([
  'beloofde_leverdatum',
  'werkelijke_leverdatum',
]);

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The Dutch format of a date: "1 sep 2026". The format uses UTC, as the parsed date does, so a
 * date stays on the same day in each time zone. The `date` pipe needs the Dutch locale data.
 */
const DATE_FORMAT = new Intl.DateTimeFormat('nl-NL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** One cell as the table shows it. An empty cell shows a dash. */
interface OrderCell {
  text: string;
  isEmpty: boolean;
}

/** One order on the current page, with the cells as the table shows them. */
interface PageOrder {
  id: string;
  cells: readonly OrderCell[];
}

const ORDER_TABLE_FEATURES = tableFeatures({
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

/**
 * Shows the orders of the order file in a table, with 10 orders on each page. The table shows
 * readable column names, Dutch dates and a dash for an empty cell. It changes only the display:
 * `Conversation` keeps the values of the file. The component keeps the page state of TanStack
 * Table. See ADR-0014.
 */
@Component({
  selector: 'app-order-table',
  imports: [NgIcon, HlmButton, HlmTableImports],
  providers: [
    provideIcons({
      lucideChevronLeft,
      lucideChevronRight,
      lucideChevronsLeft,
      lucideChevronsRight,
    }),
  ],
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

  private readonly isDateColumnByIndex = computed(() =>
    this.columnNames().map((columnName) => DATE_COLUMN_NAMES.has(columnName)),
  );

  protected readonly columnLabels = computed(() => this.columnNames().map(toColumnLabel));

  protected readonly pageOrders = computed((): readonly PageOrder[] =>
    this.table.getRowModel().rows.map((pageRow) => ({
      id: pageRow.id,
      cells: pageRow.original.map((cellText, columnIndex) =>
        toOrderCell(cellText, this.isDateColumnByIndex()[columnIndex] === true),
      ),
    })),
  );

  protected readonly orderCount = computed(() => this.orders().length);
  protected readonly hasOrders = computed(() => this.orderCount() > 0);
  protected readonly hasOneOrder = computed(() => this.orderCount() === 1);
  protected readonly pageNumber = computed(() => this.table.atoms.pagination.get().pageIndex + 1);
  protected readonly pageCount = computed(() => this.table.getPageCount());
  protected readonly canShowPreviousPage = computed(() => this.table.getCanPreviousPage());
  protected readonly canShowNextPage = computed(() => this.table.getCanNextPage());

  protected showFirstPage(): void {
    this.table.firstPage();
  }

  protected showPreviousPage(): void {
    this.table.previousPage();
  }

  protected showNextPage(): void {
    this.table.nextPage();
  }

  protected showLastPage(): void {
    this.table.lastPage();
  }
}

function toColumnLabel(columnName: string): string {
  const tidyColumnName = columnName.replaceAll('_', ' ');
  return (
    COLUMN_LABELS[columnName] ?? tidyColumnName.charAt(0).toUpperCase() + tidyColumnName.slice(1)
  );
}

function toOrderCell(cellText: string, isDateColumn: boolean): OrderCell {
  if (cellText.trim() === '') {
    return { text: '', isEmpty: true };
  }

  return { text: isDateColumn ? toDutchDate(cellText) : cellText, isEmpty: false };
}

// `Date.UTC` moves a day that does not exist to the next month, for example 2026-02-30. The date
// then does not give back the same text, so the cell keeps its text.
function toDutchDate(cellText: string): string {
  if (!ISO_DATE_PATTERN.test(cellText)) {
    return cellText;
  }

  const date = new Date(
    Date.UTC(
      Number(cellText.slice(0, 4)),
      Number(cellText.slice(5, 7)) - 1,
      Number(cellText.slice(8, 10)),
    ),
  );

  return date.toISOString().startsWith(cellText) ? DATE_FORMAT.format(date) : cellText;
}
