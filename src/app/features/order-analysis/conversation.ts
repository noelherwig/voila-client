import { HttpErrorResponse } from '@angular/common/http';
import { computed, DestroyRef, inject, resource, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { from, type Subscription, switchMap, timer } from 'rxjs';
import { type Answer, type ErrorBody } from '@open-api/voila-server';
import { OrderAnalysisApi } from './order-analysis-api';

/**
 * State of the order file: no file, a selected CSV file with the earlier questions about it, or a
 * rejected file. The earlier questions belong to the file, so a new file starts without them. The
 * service reads the text of a selected file one time, for the orders and for each question.
 */
type OrderFileState =
  | { status: 'none' }
  | {
      status: 'selected';
      fileName: string;
      orderFileText: Promise<string>;
      earlierQuestions: readonly string[];
    }
  | { status: 'rejected' };

/** One order of the order file: the text of each cell, in the order of the columns. */
export type Order = readonly string[];

/** The order file as a table: the column names of the header line and one order for each line. */
interface OrderFileTable {
  columnNames: readonly string[];
  orders: readonly Order[];
}

/** The earlier questions without a selected order file. */
const NO_EARLIER_QUESTIONS: readonly string[] = [];

/**
 * The reason that the server gave no answer: an error with a Dutch message of the server, a server
 * that cannot be reached, or an unknown error.
 */
export type QuestionError =
  | { status: 'serverError'; serverMessage: string }
  | { status: 'unreachable' }
  | { status: 'unknownError' };

/**
 * State of the current question: no question, a question without an order file, a question that
 * waits for the server, the answer of the server, or a question error.
 */
type QuestionState =
  | { status: 'none' }
  | { status: 'orderFileMissing' }
  | { status: 'asking'; isAnswerSlow: boolean }
  | { status: 'answered'; answer: Answer }
  | { status: 'failed'; questionError: QuestionError };

/** The time after which the service marks an answer as slow. The server can then be starting. */
const SLOW_ANSWER_DELAY_MS = 5000;

/**
 * Keeps the state of one conversation about an order file: the file, its orders, the earlier
 * questions and the current question. The parent `OrderAnalysisBoard` provides it, so each board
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

  readonly earlierQuestions = computed(() => {
    const orderFileState = this.orderFileState();
    return orderFileState.status === 'selected'
      ? orderFileState.earlierQuestions
      : NO_EARLIER_QUESTIONS;
  });

  readonly hasEarlierQuestions = computed(() => this.earlierQuestions().length > 0);
  readonly isOrderFileRejected = computed(() => this.orderFileState().status === 'rejected');
  readonly isOrderFileMissing = computed(() => this.questionState().status === 'orderFileMissing');
  readonly isAsking = computed(() => this.questionState().status === 'asking');

  readonly isAnswerSlow = computed(() => {
    const questionState = this.questionState();
    return questionState.status === 'asking' && questionState.isAnswerSlow;
  });

  readonly questionError = computed(() => {
    const questionState = this.questionState();
    return questionState.status === 'failed' ? questionState.questionError : null;
  });

  readonly answeredQuestion = computed(() => {
    const questionState = this.questionState();
    return questionState.status === 'answered' && questionState.answer.status === 'answered'
      ? questionState.answer
      : null;
  });

  readonly unsupportedQuestion = computed(() => {
    const questionState = this.questionState();
    return questionState.status === 'answered' && questionState.answer.status === 'unsupported'
      ? questionState.answer
      : null;
  });

  readonly deliveredOrderCount = computed(
    () =>
      this.answeredQuestion()?.groups.reduce(
        (deliveredOrderSum, group) => deliveredOrderSum + group.deliveredCount,
        0,
      ) ?? 0,
  );

  readonly lateOrderCount = computed(
    () =>
      this.answeredQuestion()?.groups.reduce(
        (lateOrderSum, group) => lateOrderSum + group.lateCount,
        0,
      ) ?? 0,
  );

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
            earlierQuestions: NO_EARLIER_QUESTIONS,
          }
        : { status: 'rejected' },
    );
    this.clearQuestion();
  }

  /**
   * Removes the order file, the earlier questions, the message about a rejected file and the
   * answer.
   */
  removeOrderFile(): void {
    this.orderFileState.set({ status: 'none' });
    this.clearQuestion();
  }

  /**
   * Sends the question, the earlier questions and the text of the order file to the server.
   * Without an order file, the service asks for one. A new question replaces the earlier answer.
   * After an answer, the question becomes an earlier question. After 5 seconds without an answer,
   * the service marks the answer as slow. A failed request gives a question error.
   *
   * @param question The question that the user asks.
   */
  askQuestion(question: string): void {
    this.questionRequest?.unsubscribe();
    const orderFileState = this.orderFileState();

    if (orderFileState.status !== 'selected') {
      this.questionState.set({ status: 'orderFileMissing' });
      return;
    }

    const { earlierQuestions } = orderFileState;
    this.questionState.set({ status: 'asking', isAnswerSlow: false });
    this.questionRequest = from(orderFileState.orderFileText)
      .pipe(
        switchMap((csv) =>
          this.orderAnalysisApi.ask({ csv, question, earlierQuestions: [...earlierQuestions] }),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        // A new file or a new question cancels this request first, so the file state is current.
        next: (answer) => {
          this.orderFileState.set({
            ...orderFileState,
            earlierQuestions: [...earlierQuestions, question],
          });
          this.questionState.set({ status: 'answered', answer });
        },
        // The error interceptor logs the error.
        error: (error: unknown) => this.questionState.set(toFailedQuestionState(error)),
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

function toFailedQuestionState(error: unknown): QuestionState {
  if (!(error instanceof HttpErrorResponse)) {
    return { status: 'failed', questionError: { status: 'unknownError' } };
  }

  // The login page shows its own message after a 401.
  if (error.status === 401) {
    return { status: 'none' };
  }

  if (error.status === 0) {
    return { status: 'failed', questionError: { status: 'unreachable' } };
  }

  if (isErrorBody(error.error)) {
    return {
      status: 'failed',
      questionError: { status: 'serverError', serverMessage: error.error.error },
    };
  }

  return { status: 'failed', questionError: { status: 'unknownError' } };
}

function isErrorBody(errorBody: unknown): errorBody is ErrorBody {
  return (
    typeof errorBody === 'object' &&
    errorBody !== null &&
    'error' in errorBody &&
    typeof errorBody.error === 'string'
  );
}
