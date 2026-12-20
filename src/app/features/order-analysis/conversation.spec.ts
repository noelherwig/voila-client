import { TestBed } from '@angular/core/testing';
import { Conversation } from './conversation';

describe('Conversation', () => {
  describe('Order file selection', () => {
    it('should have no order file at the start', () => {
      const conversation = createConversation();

      expect(conversation.orderFile()).toBeNull();
      expect(conversation.orderFileName()).toBeNull();
      expect(conversation.isOrderFileRejected()).toBe(false);
    });

    it('should keep a selected CSV file', () => {
      const conversation = createConversation();
      const orderFile = createFile('orders.csv');

      conversation.selectOrderFile(orderFile);

      expect(conversation.orderFile()).toBe(orderFile);
      expect(conversation.orderFileName()).toBe('orders.csv');
    });

    it('should accept a CSV file with an upper-case extension', () => {
      const conversation = createConversation();

      conversation.selectOrderFile(createFile('ORDERS.CSV'));

      expect(conversation.orderFileName()).toBe('ORDERS.CSV');
      expect(conversation.isOrderFileRejected()).toBe(false);
    });

    it('should replace the order file with a second file', () => {
      const conversation = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));

      conversation.selectOrderFile(createFile('other-orders.csv'));

      expect(conversation.orderFileName()).toBe('other-orders.csv');
    });
  });

  describe('Rejected file', () => {
    it('should reject a file that does not end in .csv', () => {
      const conversation = createConversation();

      conversation.selectOrderFile(createFile('orders.xlsx'));

      expect(conversation.orderFile()).toBeNull();
      expect(conversation.isOrderFileRejected()).toBe(true);
    });

    it('should remove the earlier order file when it rejects a file', () => {
      const conversation = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));

      conversation.selectOrderFile(createFile('orders.xlsx'));

      expect(conversation.orderFileName()).toBeNull();
    });

    it('should clear the rejection when the user selects a CSV file', () => {
      const conversation = createConversation();
      conversation.selectOrderFile(createFile('orders.xlsx'));

      conversation.selectOrderFile(createFile('orders.csv'));

      expect(conversation.isOrderFileRejected()).toBe(false);
    });
  });

  describe('Removed order file', () => {
    it('should remove the order file', () => {
      const conversation = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));

      conversation.removeOrderFile();

      expect(conversation.orderFile()).toBeNull();
    });

    it('should clear the rejection when the user removes the file', () => {
      const conversation = createConversation();
      conversation.selectOrderFile(createFile('orders.xlsx'));

      conversation.removeOrderFile();

      expect(conversation.isOrderFileRejected()).toBe(false);
    });
  });
});

function createConversation(): Conversation {
  TestBed.configureTestingModule({ providers: [Conversation] });

  return TestBed.inject(Conversation);
}

function createFile(fileName: string): File {
  return new File(['vestiging,vervoerder\n'], fileName, { type: 'text/csv' });
}
