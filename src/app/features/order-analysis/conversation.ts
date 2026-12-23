import { HttpErrorResponse } from '@angular/common/http';
import { computed, DestroyRef, inject, resource, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { from, type Subscription, switchMap, timer } from 'rxjs';
import {
  type Answer,
  type AnsweredQuestion,
  type ErrorBody,
  type UnsupportedQuestion,
} from '@open-api/voila-server';
import { OrderAnalysisApi } from './order-analysis-api';

/**
 * One question of the conversation with its answer: an answered question with its delivered orders,
 * an unsupported question or a help question.
 */
export type QuestionWithAnswer =
  | {
      status: 'answered';
      question: string;
      answeredQuestion: AnsweredQuestion;
      deliveredOrderCount: number;
    }
  | { status: 'unsupported'; question: string; unsupportedQuestion: UnsupportedQuestion }
  | { status: 'help'; question: string };

/**
 * State of the order file: no file, a selected CSV file with the questions and answers about it, or
 * a rejected file. The questions belong to the file, so a new file starts without them. The service
 * reads the text of a selected file one time, for the orders and for each question.
 */
type OrderFileState =
  | { status: 'none' }
  | {
      status: 'selected';
      fileName: string;
      orderFileText: Promise<string>;
      questionsWithAnswers: readonly QuestionWithAnswer[];
    }
  | { status: 'rejected' };

/** One order of the order file: the text of each cell, in the order of the columns. */
export type Order = readonly string[];

/** The order file as a table: the column names of the header line and one order for each line. */
export interface OrderFileTable {
  columnNames: readonly string[];
  orders: readonly Order[];
}

/**
 * The number of orders in the order file, and how many of them are delivered or open. An order
 * without an actual date is open.
 */
export interface OrderCounts {
  orderCount: number;
  deliveredOrderCount: number;
  openOrderCount: number;
}

/** The questions and answers without a selected order file. */
const NO_QUESTIONS_WITH_ANSWERS: readonly QuestionWithAnswer[] = [];

/**
 * The reason that the server gave no answer: an error with a Dutch message of the server, a server
 * that cannot be reached, or an unknown error.
 */
export type QuestionError =
  | { status: 'serverError'; serverMessage: string }
  | { status: 'unreachable' }
  | { status: 'unknownError' };

/**
 * A question without an answer, and the reason. Each question error gives a new object, also when
 * the same question fails again.
 */
export interface FailedQuestion {
  question: string;
  questionError: QuestionError;
}

/**
 * State of the current question: no question, a question that waits for the server, or a failed
 * question. An answer goes to the questions and answers of the order file.
 */
type QuestionState =
  | { status: 'none' }
  | { status: 'asking'; question: string; isAnswerSlow: boolean }
  | { status: 'failed'; failedQuestion: FailedQuestion };

/** The time after which the service marks an answer as slow. The server can then be starting. */
const SLOW_ANSWER_DELAY_MS = 5000;

/**
 * Keeps the state of one conversation about an order file: the file, its orders, the questions with
 * their answers and the current question. The parent `OrderAnalysisBoard` provides it, so each board
 * has its own conversation.
 */
@Service({ autoProvided: false })
export class Conversation {
  private readonly orderAnalysisApi = inject(OrderAnalysisApi);
  private readonly destroyRef = inject(DestroyRef);

  private readonly orderFileState = signal<OrderFileState>({ status: 'none' });
  private readonly questionState = signal<QuestionState>({ status: 'none' });

  private questionRequest: Subscription | undefined;

  private readonly selectedOrderFileText = computed(() => {
    const orderFileState = this.orderFileState();
    return orderFileState.status === 'selected' ? orderFileState.orderFileText : undefined;
  });

  private readonly loadedOrderFileText = resource({
    params: () => this.selectedOrderFileText(),
    loader: ({ params: orderFileText }) => orderFileText,
  });

  readonly orderFileName = computed(() => {
    const orderFileState = this.orderFileState();
    return orderFileState.status === 'selected' ? orderFileState.fileName : null;
  });

  readonly orderFileTable = computed(() =>
    this.loadedOrderFileText.hasValue() ? toOrderFileTable(this.loadedOrderFileText.value()) : null,
  );

  readonly orderCounts = computed(() => {
    const orderFileTable = this.orderFileTable();
    return orderFileTable ? toOrderCounts(orderFileTable) : null;
  });

  readonly questionsWithAnswers = computed(() => {
    const orderFileState = this.orderFileState();
    return orderFileState.status === 'selected'
      ? orderFileState.questionsWithAnswers
      : NO_QUESTIONS_WITH_ANSWERS;
  });

  readonly earlierQuestions = computed(() =>
    this.questionsWithAnswers().map((questionWithAnswer) => questionWithAnswer.question),
  );

  readonly hasEarlierQuestions = computed(() => this.earlierQuestions().length > 0);
  readonly newestQuestion = computed(() => this.earlierQuestions().at(-1) ?? null);
  readonly isOrderFileRejected = computed(() => this.orderFileState().status === 'rejected');

  readonly waitingQuestion = computed(() => {
    const questionState = this.questionState();
    return questionState.status === 'asking' ? questionState.question : null;
  });

  readonly isAsking = computed(() => this.waitingQuestion() !== null);

  readonly isAnswerSlow = computed(() => {
    const questionState = this.questionState();
    return questionState.status === 'asking' && questionState.isAnswerSlow;
  });

  readonly failedQuestion = computed(() => {
    const questionState = this.questionState();
    return questionState.status === 'failed' ? questionState.failedQuestion : null;
  });

  readonly questionError = computed(() => this.failedQuestion()?.questionError ?? null);

  /**
   * Selects the order file. The service rejects a file that does not end in ".csv". A rejected
   * file also removes the earlier order file. A new file starts a new conversation without
   * earlier questions.
   *
   * @param file The file that the user selects.
   */
  selectOrderFile(file: File): void {
    this.orderFileState.set(
      isCsvFile(file)
        ? {
            status: 'selected',
            fileName: file.name,
            orderFileText: file.text(),
            questionsWithAnswers: NO_QUESTIONS_WITH_ANSWERS,
          }
        : { status: 'rejected' },
    );
    this.clearQuestion();
  }

  /**
   * Removes the order file, the questions with their answers and the message about a rejected
   * file.
   */
  removeOrderFile(): void {
    this.orderFileState.set({ status: 'none' });
    this.clearQuestion();
  }

  /**
   * Sends the question, the earlier questions and the text of the order file to the server.
   * Without an order file, the service sends nothing. The service adds the answer after the earlier
   * answers, so the question becomes an earlier question. After 5 seconds without an answer, the
   * service marks the answer as slow. A failed request gives a question error and adds no answer.
   *
   * @param question The question that the user asks.
   */
  askQuestion(question: string): void {
    this.questionRequest?.unsubscribe();
    const orderFileState = this.orderFileState();

    if (orderFileState.status !== 'selected') {
      return;
    }

    const { questionsWithAnswers } = orderFileState;
    const earlierQuestions = this.earlierQuestions();
    this.questionState.set({ status: 'asking', question, isAnswerSlow: false });
    this.questionRequest = from(orderFileState.orderFileText)
      .pipe(
        switchMap((csv) => this.orderAnalysisApi.ask({ csv, question, earlierQuestions })),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        // A new file or a new question cancels this request first, so the file state is current.
        next: (answer) => {
          this.orderFileState.set({
            ...orderFileState,
            questionsWithAnswers: [...questionsWithAnswers, toQuestionWithAnswer(question, answer)],
          });
          this.questionState.set({ status: 'none' });
        },
        // The error interceptor logs the error.
        error: (error: unknown) => this.questionState.set(toFailedQuestionState(question, error)),
      });
    // The request also cancels the timer, when a new file or a new question cancels the request.
    this.questionRequest.add(timer(SLOW_ANSWER_DELAY_MS).subscribe(() => this.markAnswerAsSlow()));
  }

  private markAnswerAsSlow(): void {
    this.questionState.update((questionState) =>
      questionState.status === 'asking' ? { ...questionState, isAnswerSlow: true } : questionState,
    );
  }

  private clearQuestion(): void {
    this.questionRequest?.unsubscribe();
    this.questionState.set({ status: 'none' });
  }
}

function isCsvFile(file: File): boolean {
  return file.name.toLowerCase().endsWith('.csv');
}

function toQuestionWithAnswer(question: string, answer: Answer): QuestionWithAnswer {
  if (answer.status === 'unsupported') {
    return { status: 'unsupported', question, unsupportedQuestion: answer };
  }

  if (answer.status === 'help') {
    return { status: 'help', question };
  }

  const deliveredOrderCount = answer.groups.reduce(
    (deliveredOrderSum, group) => deliveredOrderSum + group.deliveredCount,
    0,
  );

  return { status: 'answered', question, answeredQuestion: answer, deliveredOrderCount };
}

function toOrderFileTable(orderFileText: string): OrderFileTable {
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

// TODO: Let the server calculate the order counts. Then remove this function.
function toOrderCounts({ columnNames, orders }: OrderFileTable): OrderCounts {
  const actualDateIndex = columnNames.indexOf('werkelijke_leverdatum');
  const deliveredOrderCount = orders.filter(
    (order) => (order[actualDateIndex] ?? '').trim() !== '',
  ).length;

  return {
    orderCount: orders.length,
    deliveredOrderCount,
    openOrderCount: orders.length - deliveredOrderCount,
  };
}

function toFailedQuestionState(question: string, error: unknown): QuestionState {
  // The login page shows its own message after a 401.
  if (error instanceof HttpErrorResponse && error.status === 401) {
    return { status: 'none' };
  }

  return { status: 'failed', failedQuestion: { question, questionError: toQuestionError(error) } };
}

function toQuestionError(error: unknown): QuestionError {
  if (!(error instanceof HttpErrorResponse)) {
    return { status: 'unknownError' };
  }

  if (error.status === 0) {
    return { status: 'unreachable' };
  }

  if (isErrorBody(error.error)) {
    return { status: 'serverError', serverMessage: error.error.error };
  }

  return { status: 'unknownError' };
}

function isErrorBody(errorBody: unknown): errorBody is ErrorBody {
  return (
    typeof errorBody === 'object' &&
    errorBody !== null &&
    'error' in errorBody &&
    typeof errorBody.error === 'string'
  );
}
