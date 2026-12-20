import { toOrderFileTable } from './to-order-file-table';

describe('toOrderFileTable', () => {
  describe('Columns', () => {
    it('should take the column names from the header line', () => {
      const orderFileText = 'order_id,vestiging,vervoerder\nORD-1001,Eindhoven,BoxKoerier\n';

      const orderFileTable = toOrderFileTable(orderFileText);

      expect(orderFileTable.columnNames).toEqual(['order_id', 'vestiging', 'vervoerder']);
    });

    it('should give no columns and no orders for an empty file', () => {
      const orderFileTable = toOrderFileTable('');

      expect(orderFileTable).toEqual({ columnNames: [], orders: [] });
    });
  });

  describe('Orders', () => {
    it('should give one order for each line after the header line', () => {
      const orderFileText =
        'order_id,vestiging\nORD-1001,Eindhoven\nORD-1002,Utrecht\nORD-1003,Zwolle\n';

      const orderFileTable = toOrderFileTable(orderFileText);

      expect(orderFileTable.orders).toEqual([
        ['ORD-1001', 'Eindhoven'],
        ['ORD-1002', 'Utrecht'],
        ['ORD-1003', 'Zwolle'],
      ]);
    });

    it('should give no orders for a file with only a header line', () => {
      const orderFileTable = toOrderFileTable('order_id,vestiging\n');

      expect(orderFileTable.orders).toEqual([]);
    });

    it('should keep an empty cell, for example the actual date of an open order', () => {
      const orderFileText =
        'order_id,beloofde_leverdatum,werkelijke_leverdatum\nORD-1112,2026-10-05,\n';

      const orderFileTable = toOrderFileTable(orderFileText);

      expect(orderFileTable.orders).toEqual([['ORD-1112', '2026-10-05', '']]);
    });

    it('should read lines that end in a carriage return and a line feed', () => {
      const orderFileText = 'order_id,vestiging\r\nORD-1001,Eindhoven\r\n';

      const orderFileTable = toOrderFileTable(orderFileText);

      expect(orderFileTable.columnNames).toEqual(['order_id', 'vestiging']);
      expect(orderFileTable.orders).toEqual([['ORD-1001', 'Eindhoven']]);
    });

    it('should skip empty lines', () => {
      const orderFileText = 'order_id,vestiging\n\nORD-1001,Eindhoven\n\n';

      const orderFileTable = toOrderFileTable(orderFileText);

      expect(orderFileTable.orders).toEqual([['ORD-1001', 'Eindhoven']]);
    });

    it('should add empty cells to a line with fewer cells than columns', () => {
      const orderFileText = 'order_id,vestiging,vervoerder\nORD-1001\n';

      const orderFileTable = toOrderFileTable(orderFileText);

      expect(orderFileTable.orders).toEqual([['ORD-1001', '', '']]);
    });

    it('should leave out the cells after the last column', () => {
      const orderFileText = 'order_id,vestiging\nORD-1001,Eindhoven,BoxKoerier\n';

      const orderFileTable = toOrderFileTable(orderFileText);

      expect(orderFileTable.orders).toEqual([['ORD-1001', 'Eindhoven']]);
    });
  });
});
