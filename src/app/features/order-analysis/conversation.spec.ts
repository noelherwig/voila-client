import { HttpErrorResponse } from '@angular/common/http';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { Conversation } from './conversation';
import {
  type Answer,
  type AnsweredQuestion,
  type AskRequest,
  type ErrorBody,
  type UnsupportedQuestion,
} from '@open-api/voila-server';
import { OrderAnalysisApi } from './order-analysis-api';

const ORDER_FILE_CONTENT = 'vestiging,vervoerder\nUtrecht,BoxKoerier\n';
const QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const FOLLOW_UP_QUESTION =
  'En bij welke vestiging is het percentage te late leveringen het hoogst?';

const LATE_ORDERS_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_count',
  groupBy: 'vestiging',
  groups: [
    { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15, isAnswer: true },
    { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20, isAnswer: false },
    { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40, isAnswer: false },
  ],
  openOrderCount: 12,
  summary: 'Utrecht heeft de meeste te late orders: 9 van 60.',
  explanation:
    'Per vestiging is het aantal te late orders geteld. Een order is te laat als de werkelijke leverdatum na de beloofde leverdatum ligt.',
};

const REVENUE_QUESTION: UnsupportedQuestion = {
  status: 'unsupported',
  missingData: ['omzet'],
  explanation: 'Deze vraag is niet te beantwoorden met dit bestand. Er ontbreekt: omzet.',
};

const SERVER_ERROR_BODY: ErrorBody = { error: 'Het bestand mist de kolommen: vestiging.' };

describe('Conversation', () => {
  describe('Order file selection', () => {
    it('should have no order file at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.orderFileName()).toBeNull();
      expect(conversation.isOrderFileRejected()).toBe(false);
    });

    it('should keep a selected CSV file', () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createFile('orders.csv'));

      expect(conversation.orderFileName()).toBe('orders.csv');
    });

    it('should accept a CSV file with an upper-case extension', () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createFile('ORDERS.CSV'));

      expect(conversation.orderFileName()).toBe('ORDERS.CSV');
      expect(conversation.isOrderFileRejected()).toBe(false);
    });

    it('should replace the order file with a second file', () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));

      conversation.selectOrderFile(createFile('other-orders.csv'));

      expect(conversation.orderFileName()).toBe('other-orders.csv');
    });
  });

  describe('Rejected file', () => {
    it('should reject a file that does not end in .csv', () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createFile('orders.xlsx'));

      expect(conversation.orderFileName()).toBeNull();
      expect(conversation.isOrderFileRejected()).toBe(true);
    });

    it('should remove the earlier order file when it rejects a file', () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));

      conversation.selectOrderFile(createFile('orders.xlsx'));

      expect(conversation.orderFileName()).toBeNull();
    });

    it('should clear the rejection when the user selects a CSV file', () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.xlsx'));

      conversation.selectOrderFile(createFile('orders.csv'));

      expect(conversation.isOrderFileRejected()).toBe(false);
    });
  });

  describe('Removed order file', () => {
    it('should remove the order file', () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));

      conversation.removeOrderFile();

      expect(conversation.orderFileName()).toBeNull();
    });

    it('should clear the rejection when the user removes the file', () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.xlsx'));

      conversation.removeOrderFile();

      expect(conversation.isOrderFileRejected()).toBe(false);
    });
  });

  describe('Orders of the order file', () => {
    it('should have no orders at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.orderFileTable()).toBeNull();
    });

    it('should read the orders of a selected order file', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createFile('orders.csv'));
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()).toEqual({
        columnNames: ['vestiging', 'vervoerder'],
        orders: [['Utrecht', 'BoxKoerier']],
      });
    });

    it('should read the orders of a second order file', async () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      await waitForOrderFileTable();

      conversation.selectOrderFile(
        new File(['vestiging\nZwolle\n'], 'other-orders.csv', { type: 'text/csv' }),
      );
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()).toEqual({
        columnNames: ['vestiging'],
        orders: [['Zwolle']],
      });
    });

    it('should remove the orders with the order file', async () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      await waitForOrderFileTable();

      conversation.removeOrderFile();
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()).toBeNull();
    });

    it('should have no orders for a rejected file', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createFile('orders.xlsx'));
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()).toBeNull();
    });

    it('should give one order for each line after the header line', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(
        createOrderFile(
          'order_id,vestiging\nORD-1001,Eindhoven\nORD-1002,Utrecht\nORD-1003,Zwolle\n',
        ),
      );
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()?.orders).toEqual([
        ['ORD-1001', 'Eindhoven'],
        ['ORD-1002', 'Utrecht'],
        ['ORD-1003', 'Zwolle'],
      ]);
    });

    it('should give no orders for a file with only a header line', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createOrderFile('order_id,vestiging\n'));
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()?.orders).toEqual([]);
    });

    it('should keep an empty cell, for example the actual date of an open order', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(
        createOrderFile(
          'order_id,beloofde_leverdatum,werkelijke_leverdatum\nORD-1112,2026-10-05,\n',
        ),
      );
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()?.orders).toEqual([['ORD-1112', '2026-10-05', '']]);
    });

    it('should read lines that end in a carriage return and a line feed', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createOrderFile('order_id,vestiging\r\nORD-1001,Eindhoven\r\n'));
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()).toEqual({
        columnNames: ['order_id', 'vestiging'],
        orders: [['ORD-1001', 'Eindhoven']],
      });
    });

    it('should skip empty lines', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createOrderFile('order_id,vestiging\n\nORD-1001,Eindhoven\n\n'));
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()?.orders).toEqual([['ORD-1001', 'Eindhoven']]);
    });

    it('should add empty cells to a line with fewer cells than columns', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createOrderFile('order_id,vestiging,vervoerder\nORD-1001\n'));
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()?.orders).toEqual([['ORD-1001', '', '']]);
    });

    it('should leave out the cells after the last column', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(
        createOrderFile('order_id,vestiging\nORD-1001,Eindhoven,BoxKoerier\n'),
      );
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()?.orders).toEqual([['ORD-1001', 'Eindhoven']]);
    });
  });

  describe('Columns of the order file', () => {
    it('should take the column names from the header line', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(
        createOrderFile('order_id,vestiging,vervoerder\nORD-1001,Eindhoven,BoxKoerier\n'),
      );
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()?.columnNames).toEqual([
        'order_id',
        'vestiging',
        'vervoerder',
      ]);
    });

    it('should give no columns and no orders for an empty file', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createOrderFile(''));
      await waitForOrderFileTable();

      expect(conversation.orderFileTable()).toEqual({ columnNames: [], orders: [] });
    });
  });

  describe('Question', () => {
    it('should have no answer at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.answeredQuestion()).toBeNull();
    });

    it('should send the text of the order file and the question to the server', async () => {
      const { conversation, askSpy } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));

      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      expect(askSpy).toHaveBeenCalledWith({
        csv: ORDER_FILE_CONTENT,
        question: QUESTION,
        earlierQuestions: [],
      });
    });

    it('should keep the answer of the server with the groups in the server order', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

      expect(conversation.answeredQuestion()).toEqual(LATE_ORDERS_PER_BRANCH);
    });

    it('should keep the question with its answer', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

      expect(conversation.questionWithAnswer()).toEqual({
        question: QUESTION,
        answeredQuestion: LATE_ORDERS_PER_BRANCH,
      });
    });

    it('should hide the earlier answer while it asks a new question', async () => {
      const { conversation, pendingAnswers } = await createAnsweredConversation();

      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      expect(pendingAnswers).toHaveLength(2);
      expect(conversation.answeredQuestion()).toBeNull();
    });

    it('should read the order file one time for the orders and each question', async () => {
      const { conversation, pendingAnswers } = createConversation();
      const orderFile = createFile('orders.csv');
      const fileReadSpy = vi.spyOn(orderFile, 'text');
      conversation.selectOrderFile(orderFile);
      await waitForOrderFileTable();

      conversation.askQuestion(QUESTION);
      await waitForFileRead();
      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);
      conversation.askQuestion(FOLLOW_UP_QUESTION);
      await waitForFileRead();

      expect(fileReadSpy).toHaveBeenCalledTimes(1);
      expect(pendingAnswers).toHaveLength(2);
    });

    it('should ignore the answer to an earlier question', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion('Eerste vraag?');
      await waitForFileRead();
      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

      expect(conversation.answeredQuestion()).toBeNull();
    });
  });

  describe('Delivered orders', () => {
    it('should have no delivered orders before an answer', () => {
      const { conversation } = createConversation();

      expect(conversation.deliveredOrderCount()).toBe(0);
    });

    it('should count the delivered orders of all groups in the answer', async () => {
      const { conversation } = await createAnsweredConversation();

      expect(conversation.deliveredOrderCount()).toBe(100);
    });
  });

  describe('Missing order file', () => {
    it('should ask for an order file when the user asks a question without one', () => {
      const { conversation, askSpy } = createConversation();

      conversation.askQuestion(QUESTION);

      expect(conversation.isOrderFileMissing()).toBe(true);
      expect(askSpy).not.toHaveBeenCalled();
    });

    it('should ask for an order file when the user asks a question after a rejected file', () => {
      const { conversation, askSpy } = createConversation();
      conversation.selectOrderFile(createFile('orders.xlsx'));

      conversation.askQuestion(QUESTION);

      expect(conversation.isOrderFileMissing()).toBe(true);
      expect(askSpy).not.toHaveBeenCalled();
    });

    it('should clear the message when the user selects an order file', () => {
      const { conversation } = createConversation();
      conversation.askQuestion(QUESTION);

      conversation.selectOrderFile(createFile('orders.csv'));

      expect(conversation.isOrderFileMissing()).toBe(false);
    });
  });

  describe('New order file', () => {
    it('should remove the answer when the user selects a new order file', async () => {
      const { conversation } = await createAnsweredConversation();

      conversation.selectOrderFile(createFile('other-orders.csv'));

      expect(conversation.answeredQuestion()).toBeNull();
    });

    it('should remove the answer when the user removes the order file', async () => {
      const { conversation } = await createAnsweredConversation();

      conversation.removeOrderFile();

      expect(conversation.answeredQuestion()).toBeNull();
    });

    it('should ignore the answer to a question about an earlier order file', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      await waitForFileRead();
      conversation.selectOrderFile(createFile('other-orders.csv'));

      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

      expect(conversation.answeredQuestion()).toBeNull();
    });
  });

  describe('Other answers', () => {
    it('should show no answer after an error of the server', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(new Error('The server failed.'));

      expect(conversation.answeredQuestion()).toBeNull();
      expect(conversation.unsupportedQuestion()).toBeNull();
      expect(conversation.isOrderFileMissing()).toBe(false);
    });
  });

  describe('Waiting for an answer', () => {
    it('should not wait for an answer at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.isAsking()).toBe(false);
    });

    it('should wait for an answer after the user asks a question', async () => {
      const { conversation } = await createAskingConversation();

      expect(conversation.isAsking()).toBe(true);
    });

    it('should stop the wait after the answer', async () => {
      const { conversation } = await createAnsweredConversation();

      expect(conversation.isAsking()).toBe(false);
    });

    it('should stop the wait after an error of the server', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(createHttpError(502, SERVER_ERROR_BODY));

      expect(conversation.isAsking()).toBe(false);
    });

    it('should stop the wait when the user selects a new order file', async () => {
      const { conversation } = await createAskingConversation();

      conversation.selectOrderFile(createFile('other-orders.csv'));

      expect(conversation.isAsking()).toBe(false);
    });

    it('should not wait for an answer without an order file', () => {
      const { conversation } = createConversation();

      conversation.askQuestion(QUESTION);

      expect(conversation.isAsking()).toBe(false);
    });
  });

  describe('Slow answer', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should not mark the answer as slow before 5 seconds', async () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);

      await vi.advanceTimersByTimeAsync(4999);

      expect(conversation.isAnswerSlow()).toBe(false);
    });

    it('should mark the answer as slow after 5 seconds', async () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);

      await vi.advanceTimersByTimeAsync(5000);

      expect(conversation.isAnswerSlow()).toBe(true);
      expect(conversation.isAsking()).toBe(true);
    });

    it('should remove the slow mark after the answer', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      await vi.advanceTimersByTimeAsync(5000);

      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

      expect(conversation.isAnswerSlow()).toBe(false);
      expect(conversation.answeredQuestion()).toEqual(LATE_ORDERS_PER_BRANCH);
    });

    it('should keep the answer when it arrives before 5 seconds', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      await vi.advanceTimersByTimeAsync(0);
      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

      await vi.advanceTimersByTimeAsync(5000);

      expect(conversation.isAnswerSlow()).toBe(false);
      expect(conversation.answeredQuestion()).toEqual(LATE_ORDERS_PER_BRANCH);
    });

    it('should start the 5 seconds again for a new question', async () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion('Eerste vraag?');
      await vi.advanceTimersByTimeAsync(4000);
      conversation.askQuestion(QUESTION);

      await vi.advanceTimersByTimeAsync(4000);

      expect(conversation.isAnswerSlow()).toBe(false);
    });

    it('should not mark the answer as slow after the user removes the order file', async () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      conversation.removeOrderFile();

      await vi.advanceTimersByTimeAsync(5000);

      expect(conversation.isAnswerSlow()).toBe(false);
    });
  });

  describe('Question error', () => {
    it('should have no question error at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.questionError()).toBeNull();
    });

    it('should keep the message of the server for an error with a message', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(createHttpError(400, SERVER_ERROR_BODY));

      expect(conversation.questionError()).toEqual({
        status: 'serverError',
        serverMessage: SERVER_ERROR_BODY.error,
      });
    });

    it('should mark the server as unreachable when the request gets no response', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(createHttpError(0, null));

      expect(conversation.questionError()).toEqual({ status: 'unreachable' });
    });

    it('should give an unknown error for an error of the server without a message', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(createHttpError(500, '<html>Internal Server Error</html>'));

      expect(conversation.questionError()).toEqual({ status: 'unknownError' });
    });

    it('should give an unknown error for a message of the server that is not text', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(createHttpError(500, { error: 500 }));

      expect(conversation.questionError()).toEqual({ status: 'unknownError' });
    });

    it('should give an unknown error for an error that is not an HTTP error', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(new Error('The file could not be read.'));

      expect(conversation.questionError()).toEqual({ status: 'unknownError' });
    });

    it('should show no question error after a wrong access code', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(createHttpError(401, { error: 'De toegangscode is onjuist.' }));

      expect(conversation.questionError()).toBeNull();
    });

    it('should remove the question error when the user asks a new question', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();
      pendingAnswers[0]?.error(createHttpError(400, SERVER_ERROR_BODY));

      conversation.askQuestion(QUESTION);

      expect(conversation.questionError()).toBeNull();
    });

    it('should remove the question error when the user selects a new order file', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();
      pendingAnswers[0]?.error(createHttpError(400, SERVER_ERROR_BODY));

      conversation.selectOrderFile(createFile('other-orders.csv'));

      expect(conversation.questionError()).toBeNull();
    });

    it('should show no question error for an answer', async () => {
      const { conversation } = await createAnsweredConversation();

      expect(conversation.questionError()).toBeNull();
    });
  });

  describe('Unsupported question', () => {
    it('should have no unsupported answer at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.unsupportedQuestion()).toBeNull();
    });

    it('should keep the unsupported answer of the server without an answered question', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion('Welke vestiging heeft de meeste omzet?');
      await waitForFileRead();

      pendingAnswers[0]?.next(REVENUE_QUESTION);

      expect(conversation.unsupportedQuestion()).toEqual(REVENUE_QUESTION);
      expect(conversation.answeredQuestion()).toBeNull();
    });

    it('should show no unsupported answer for an answered question', async () => {
      const { conversation } = await createAnsweredConversation();

      expect(conversation.unsupportedQuestion()).toBeNull();
    });

    it('should hide the unsupported answer while it asks a new question', async () => {
      const { conversation } = await createUnsupportedConversation();

      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      expect(conversation.unsupportedQuestion()).toBeNull();
    });

    it('should remove the unsupported answer when the user selects a new order file', async () => {
      const { conversation } = await createUnsupportedConversation();

      conversation.selectOrderFile(createFile('other-orders.csv'));

      expect(conversation.unsupportedQuestion()).toBeNull();
    });
  });

  describe('Earlier questions', () => {
    it('should have no earlier questions at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.earlierQuestions()).toEqual([]);
      expect(conversation.hasEarlierQuestions()).toBe(false);
    });

    it('should keep a question as an earlier question after its answer', async () => {
      const { conversation } = await createAnsweredConversation();

      expect(conversation.earlierQuestions()).toEqual([QUESTION]);
      expect(conversation.hasEarlierQuestions()).toBe(true);
    });

    it('should send the earlier questions with a follow-up question', async () => {
      const { conversation, askSpy } = await createAnsweredConversation();

      conversation.askQuestion(FOLLOW_UP_QUESTION);
      await waitForFileRead();

      expect(askSpy).toHaveBeenLastCalledWith({
        csv: ORDER_FILE_CONTENT,
        question: FOLLOW_UP_QUESTION,
        earlierQuestions: [QUESTION],
      });
    });

    it('should send the earlier questions oldest first', async () => {
      const { conversation, askSpy, pendingAnswers } = await createAnsweredConversation();
      conversation.askQuestion(FOLLOW_UP_QUESTION);
      await waitForFileRead();
      pendingAnswers[1]?.next(LATE_ORDERS_PER_BRANCH);

      conversation.askQuestion('En per vervoerder?');
      await waitForFileRead();

      expect(askSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ earlierQuestions: [QUESTION, FOLLOW_UP_QUESTION] }),
      );
      expect(conversation.earlierQuestions()).toEqual([QUESTION, FOLLOW_UP_QUESTION]);
    });

    it('should keep a question with an unsupported answer as an earlier question', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion('Welke vestiging heeft de meeste omzet?');
      await waitForFileRead();

      pendingAnswers[0]?.next(REVENUE_QUESTION);

      expect(conversation.earlierQuestions()).toEqual(['Welke vestiging heeft de meeste omzet?']);
    });

    it('should not keep a question after an error of the server', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      pendingAnswers[0]?.error(new Error('The server failed.'));

      expect(conversation.earlierQuestions()).toEqual([]);
    });

    it('should not keep a question that a newer question replaces', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion('Eerste vraag?');
      await waitForFileRead();
      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);
      pendingAnswers[1]?.next(LATE_ORDERS_PER_BRANCH);

      expect(conversation.earlierQuestions()).toEqual([QUESTION]);
    });

    it('should remove the earlier questions when the user selects a new order file', async () => {
      const { conversation } = await createAnsweredConversation();

      conversation.selectOrderFile(createFile('other-orders.csv'));

      expect(conversation.earlierQuestions()).toEqual([]);
    });

    it('should remove the earlier questions when the user removes the order file', async () => {
      const { conversation } = await createAnsweredConversation();

      conversation.removeOrderFile();

      expect(conversation.earlierQuestions()).toEqual([]);
    });

    it('should remove the earlier questions when the service rejects a file', async () => {
      const { conversation } = await createAnsweredConversation();

      conversation.selectOrderFile(createFile('orders.xlsx'));

      expect(conversation.earlierQuestions()).toEqual([]);
    });
  });
});

function createConversation() {
  const pendingAnswers: Subject<Answer>[] = [];
  const askSpy = vi.fn<(askRequest: AskRequest) => Subject<Answer>>(() => {
    const pendingAnswer = new Subject<Answer>();
    pendingAnswers.push(pendingAnswer);
    return pendingAnswer;
  });
  TestBed.configureTestingModule({
    providers: [Conversation, { provide: OrderAnalysisApi, useValue: { ask: askSpy } }],
  });

  return { conversation: TestBed.inject(Conversation), askSpy, pendingAnswers };
}

async function createAskingConversation() {
  const conversationParts = createConversation();
  conversationParts.conversation.selectOrderFile(createFile('orders.csv'));
  conversationParts.conversation.askQuestion(QUESTION);
  await waitForFileRead();

  return conversationParts;
}

async function createAnsweredConversation() {
  const conversationParts = await createAskingConversation();
  conversationParts.pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

  return conversationParts;
}

async function createUnsupportedConversation() {
  const conversationParts = createConversation();
  conversationParts.conversation.selectOrderFile(createFile('orders.csv'));
  conversationParts.conversation.askQuestion('Welke vestiging heeft de meeste omzet?');
  await waitForFileRead();
  conversationParts.pendingAnswers[0]?.next(REVENUE_QUESTION);

  return conversationParts;
}

/** The conversation reads the order file with a promise. Wait until the read is done. */
async function waitForFileRead(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
}

/** The conversation reads the orders with a resource. Wait until the app is stable again. */
async function waitForOrderFileTable(): Promise<void> {
  await TestBed.inject(ApplicationRef).whenStable();
}

function createHttpError(status: number, errorBody: unknown): HttpErrorResponse {
  return new HttpErrorResponse({ status, error: errorBody, url: 'https://server.test/api/ask' });
}

function createFile(fileName: string): File {
  return new File([ORDER_FILE_CONTENT], fileName, { type: 'text/csv' });
}

function createOrderFile(orderFileText: string): File {
  return new File([orderFileText], 'orders.csv', { type: 'text/csv' });
}
