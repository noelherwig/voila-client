/** One order of the order file: the text of each cell, in the order of the columns. */
export type Order = readonly string[];

/** The order file as a table: the column names of the header line and one order for each line. */
export interface OrderFileTable {
  columnNames: readonly string[];
  orders: readonly Order[];
}

/**
 * Converts the text of the order file to a table. The function splits the lines and the commas. It
 * does not support quoted fields, because the brief fixes one CSV format. Each order gets one cell
 * for each column. See ADR-0014.
 *
 * @param orderFileText The full text of the order file.
 * @returns The column names of the first line and the orders of the other lines.
 */
export function toOrderFileTable(orderFileText: string): OrderFileTable {
  const [headerLine, ...orderLines] = orderFileText.split(/\r?\n/).filter((line) => line !== '');

  if (headerLine === undefined) {
    return { columnNames: [], orders: [] };
  }

  const columnNames = headerLine.split(',');
  const orders = orderLines.map((orderLine) => {
    const cells = orderLine.split(',');
    return columnNames.map((_columnName, columnIndex) => cells[columnIndex] ?? '');
  });

  return { columnNames, orders };
}
