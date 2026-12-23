import { HttpErrorResponse } from '@angular/common/http';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { Conversation, type QuestionWithAnswer } from './conversation';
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

const LATE_PERCENTAGE_PER_CARRIER: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_percentage',
  groupBy: 'vervoerder',
  groups: [
    { name: 'PakketPlus', lateCount: 6, deliveredCount: 30, latePercentage: 20, isAnswer: true },
    { name: 'BoxKoerier', lateCount: 2, deliveredCount: 20, latePercentage: 10, isAnswer: false },
  ],
  openOrderCount: 12,
  summary: 'PakketPlus heeft het hoogste percentage te late orders: 20%.',
  explanation:
    'Per vervoerder is het percentage te late orders berekend. Alleen geleverde orders tellen mee.',
};

const REVENUE_QUESTION_TEXT = 'Welke vestiging heeft de meeste omzet?';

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

  describe('Order counts', () => {
    it('should have no order counts at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.orderCounts()).toBeNull();
    });

    it('should count the orders, the delivered orders and the open orders', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(
        createOrderFile(
          'order_id,werkelijke_leverdatum\nORD-1001,2026-09-01\nORD-1002,2026-09-02\nORD-1003,\n',
        ),
      );
      await waitForOrderFileTable();

      expect(conversation.orderCounts()).toEqual({
        orderCount: 3,
        deliveredOrderCount: 2,
        openOrderCount: 1,
      });
    });

    it('should count one order', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(
        createOrderFile('order_id,werkelijke_leverdatum\nORD-1001,2026-09-01\n'),
      );
      await waitForOrderFileTable();

      expect(conversation.orderCounts()).toEqual({
        orderCount: 1,
        deliveredOrderCount: 1,
        openOrderCount: 0,
      });
    });

    it('should count no orders for a file with only a header line', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createOrderFile('order_id,werkelijke_leverdatum\n'));
      await waitForOrderFileTable();

      expect(conversation.orderCounts()).toEqual({
        orderCount: 0,
        deliveredOrderCount: 0,
        openOrderCount: 0,
      });
    });

    it('should count an order with only spaces as the actual date as open', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createOrderFile('order_id,werkelijke_leverdatum\nORD-1001, \n'));
      await waitForOrderFileTable();

      expect(conversation.orderCounts()?.openOrderCount).toBe(1);
    });

    it('should count each order as open when the file has no actual date column', async () => {
      const { conversation } = createConversation();

      conversation.selectOrderFile(createOrderFile('order_id,vestiging\nORD-1001,Eindhoven\n'));
      await waitForOrderFileTable();

      expect(conversation.orderCounts()).toEqual({
        orderCount: 1,
        deliveredOrderCount: 0,
        openOrderCount: 1,
      });
    });

    it('should remove the order counts with the order file', async () => {
      const { conversation } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      await waitForOrderFileTable();

      conversation.removeOrderFile();
      await waitForOrderFileTable();

      expect(conversation.orderCounts()).toBeNull();
    });
  });

  describe('Question', () => {
    it('should have no questions with answers at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.questionsWithAnswers()).toEqual([]);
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

    it('should keep the question with its answer and the groups in the server order', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

      expect(conversation.questionsWithAnswers()).toEqual([
        {
          status: 'answered',
          question: QUESTION,
          answeredQuestion: LATE_ORDERS_PER_BRANCH,
          deliveredOrderCount: 100,
        },
      ]);
    });

    it('should keep the earlier answers while it asks a new question', async () => {
      const { conversation, pendingAnswers } = await createAnsweredConversation();

      conversation.askQuestion(FOLLOW_UP_QUESTION);
      await waitForFileRead();

      expect(pendingAnswers).toHaveLength(2);
      expect(toQuestions(conversation.questionsWithAnswers())).toEqual([QUESTION]);
    });

    it('should add a new answer after the earlier answers', async () => {
      const { conversation, pendingAnswers } = await createAnsweredConversation();
      conversation.askQuestion(FOLLOW_UP_QUESTION);
      await waitForFileRead();

      pendingAnswers[1]?.next(LATE_PERCENTAGE_PER_CARRIER);

      expect(toQuestions(conversation.questionsWithAnswers())).toEqual([
        QUESTION,
        FOLLOW_UP_QUESTION,
      ]);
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

    it('should ignore the answer to a question that a newer question replaces', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion('Eerste vraag?');
      await waitForFileRead();
      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);
      pendingAnswers[1]?.next(LATE_ORDERS_PER_BRANCH);

      expect(toQuestions(conversation.questionsWithAnswers())).toEqual([QUESTION]);
    });
  });

  describe('Delivered orders', () => {
    it('should count the delivered orders of all groups in each answer', async () => {
      const { conversation, pendingAnswers } = await createAnsweredConversation();
      conversation.askQuestion(FOLLOW_UP_QUESTION);
      await waitForFileRead();

      pendingAnswers[1]?.next(LATE_PERCENTAGE_PER_CARRIER);

      expect(toDeliveredOrderCounts(conversation.questionsWithAnswers())).toEqual([100, 50]);
    });
  });

  describe('Missing order file', () => {
    it('should not send a question without an order file', () => {
      const { conversation, askSpy } = createConversation();

      conversation.askQuestion(QUESTION);

      expect(askSpy).not.toHaveBeenCalled();
    });
  });

  describe('New order file', () => {
    it('should remove the answers when the user selects a new order file', async () => {
      const { conversation } = await createAnsweredConversation();

      conversation.selectOrderFile(createFile('other-orders.csv'));

      expect(conversation.questionsWithAnswers()).toEqual([]);
    });

    it('should remove the answers when the user removes the order file', async () => {
      const { conversation } = await createAnsweredConversation();

      conversation.removeOrderFile();

      expect(conversation.questionsWithAnswers()).toEqual([]);
    });

    it('should remove the answers when the service rejects a file', async () => {
      const { conversation } = await createAnsweredConversation();

      conversation.selectOrderFile(createFile('orders.xlsx'));

      expect(conversation.questionsWithAnswers()).toEqual([]);
    });

    it('should ignore the answer to a question about an earlier order file', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      await waitForFileRead();
      conversation.selectOrderFile(createFile('other-orders.csv'));

      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

      expect(conversation.questionsWithAnswers()).toEqual([]);
    });
  });

  describe('Other answers', () => {
    it('should add no answer after an error of the server', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(new Error('The server failed.'));

      expect(conversation.questionsWithAnswers()).toEqual([]);
    });

    it('should keep the earlier answers after an error of the server', async () => {
      const { conversation, pendingAnswers } = await createAnsweredConversation();
      conversation.askQuestion(FOLLOW_UP_QUESTION);
      await waitForFileRead();

      pendingAnswers[1]?.error(new Error('The server failed.'));

      expect(toQuestions(conversation.questionsWithAnswers())).toEqual([QUESTION]);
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

  describe('Waiting question', () => {
    it('should have no waiting question at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.waitingQuestion()).toBeNull();
    });

    it('should give the question that waits for its answer', async () => {
      const { conversation } = await createAskingConversation();

      expect(conversation.waitingQuestion()).toBe(QUESTION);
    });

    it('should have no waiting question after the answer', async () => {
      const { conversation } = await createAnsweredConversation();

      expect(conversation.waitingQuestion()).toBeNull();
    });

    it('should have no waiting question after an error of the server', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(createHttpError(502, SERVER_ERROR_BODY));

      expect(conversation.waitingQuestion()).toBeNull();
    });

    it('should have no waiting question after the user removes the order file', async () => {
      const { conversation } = await createAskingConversation();

      conversation.removeOrderFile();

      expect(conversation.waitingQuestion()).toBeNull();
    });
  });

  describe('Failed question', () => {
    it('should have no failed question while the question waits', async () => {
      const { conversation } = await createAskingConversation();

      expect(conversation.failedQuestion()).toBeNull();
    });

    it('should give the question that got an error', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();

      pendingAnswers[0]?.error(createHttpError(502, SERVER_ERROR_BODY));

      expect(conversation.failedQuestion()?.question).toBe(QUESTION);
    });

    it('should give a new failed question when the same question fails again', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();
      pendingAnswers[0]?.error(createHttpError(502, SERVER_ERROR_BODY));
      const firstFailedQuestion = conversation.failedQuestion();
      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      pendingAnswers[1]?.error(createHttpError(502, SERVER_ERROR_BODY));

      expect(conversation.failedQuestion()).toEqual(firstFailedQuestion);
      expect(conversation.failedQuestion()).not.toBe(firstFailedQuestion);
    });

    it('should remove the failed question when the user asks a new question', async () => {
      const { conversation, pendingAnswers } = await createAskingConversation();
      pendingAnswers[0]?.error(createHttpError(502, SERVER_ERROR_BODY));

      conversation.askQuestion(FOLLOW_UP_QUESTION);

      expect(conversation.failedQuestion()).toBeNull();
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
      expect(toQuestions(conversation.questionsWithAnswers())).toEqual([QUESTION]);
    });

    it('should keep the answer when it arrives before 5 seconds', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(QUESTION);
      await vi.advanceTimersByTimeAsync(0);
      pendingAnswers[0]?.next(LATE_ORDERS_PER_BRANCH);

      await vi.advanceTimersByTimeAsync(5000);

      expect(conversation.isAnswerSlow()).toBe(false);
      expect(toQuestions(conversation.questionsWithAnswers())).toEqual([QUESTION]);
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
    it('should keep the question with its unsupported answer', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion(REVENUE_QUESTION_TEXT);
      await waitForFileRead();

      pendingAnswers[0]?.next(REVENUE_QUESTION);

      expect(conversation.questionsWithAnswers()).toEqual([
        {
          status: 'unsupported',
          question: REVENUE_QUESTION_TEXT,
          unsupportedQuestion: REVENUE_QUESTION,
        },
      ]);
    });

    it('should keep an unsupported answer after an answered question', async () => {
      const { conversation, pendingAnswers } = await createAnsweredConversation();
      conversation.askQuestion(REVENUE_QUESTION_TEXT);
      await waitForFileRead();

      pendingAnswers[1]?.next(REVENUE_QUESTION);

      expect(toQuestions(conversation.questionsWithAnswers())).toEqual([
        QUESTION,
        REVENUE_QUESTION_TEXT,
      ]);
    });
  });

  describe('Help question', () => {
    it('should keep the question with its help answer', async () => {
      const { conversation, pendingAnswers } = createConversation();
      conversation.selectOrderFile(createFile('orders.csv'));
      conversation.askQuestion('Wat kan ik vragen?');
      await waitForFileRead();

      pendingAnswers[0]?.next({ status: 'help' });

      expect(conversation.questionsWithAnswers()).toEqual([
        { status: 'help', question: 'Wat kan ik vragen?' },
      ]);
    });
  });

  describe('Earlier questions', () => {
    it('should have no earlier questions at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.hasEarlierQuestions()).toBe(false);
    });

    it('should keep a question as an earlier question after its answer', async () => {
      const { conversation } = await createAnsweredConversation();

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
      pendingAnswers[1]?.next(LATE_PERCENTAGE_PER_CARRIER);

      conversation.askQuestion('En per vervoerder?');
      await waitForFileRead();

      expect(askSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ earlierQuestions: [QUESTION, FOLLOW_UP_QUESTION] }),
      );
    });

    it('should send a question with an unsupported answer as an earlier question', async () => {
      const { conversation, askSpy } = await createUnsupportedConversation();

      conversation.askQuestion(QUESTION);
      await waitForFileRead();

      expect(askSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ earlierQuestions: [REVENUE_QUESTION_TEXT] }),
      );
    });

    it('should not send a question after an error of the server', async () => {
      const { conversation, askSpy, pendingAnswers } = await createAskingConversation();
      pendingAnswers[0]?.error(new Error('The server failed.'));

      conversation.askQuestion(FOLLOW_UP_QUESTION);
      await waitForFileRead();

      expect(askSpy).toHaveBeenLastCalledWith(expect.objectContaining({ earlierQuestions: [] }));
    });

    it('should have no earlier questions after the user selects a new order file', async () => {
      const { conversation } = await createAnsweredConversation();

      conversation.selectOrderFile(createFile('other-orders.csv'));

      expect(conversation.hasEarlierQuestions()).toBe(false);
    });
  });

  describe('Newest question', () => {
    it('should have no newest question at the start', () => {
      const { conversation } = createConversation();

      expect(conversation.newestQuestion()).toBeNull();
    });

    it('should give the question of the newest answer', async () => {
      const { conversation, pendingAnswers } = await createAnsweredConversation();
      conversation.askQuestion(FOLLOW_UP_QUESTION);
      await waitForFileRead();

      pendingAnswers[1]?.next(LATE_PERCENTAGE_PER_CARRIER);

      expect(conversation.newestQuestion()).toBe(FOLLOW_UP_QUESTION);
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
  conversationParts.conversation.askQuestion(REVENUE_QUESTION_TEXT);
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

function toQuestions(questionsWithAnswers: readonly QuestionWithAnswer[]): string[] {
  return questionsWithAnswers.map((questionWithAnswer) => questionWithAnswer.question);
}

function toDeliveredOrderCounts(questionsWithAnswers: readonly QuestionWithAnswer[]): number[] {
  return questionsWithAnswers.map((questionWithAnswer) =>
    questionWithAnswer.status === 'answered' ? questionWithAnswer.deliveredOrderCount : 0,
  );
}
