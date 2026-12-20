import { computed, DestroyRef, inject, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { from, type Subscription, switchMap } from 'rxjs';
import { type Answer } from '@open-api/voila-server';
import { OrderAnalysisApi } from './order-analysis-api';

/** State of the order file: no file, a selected CSV file or a rejected file. */
type OrderFileState =
  { status: 'none' } | { status: 'selected'; file: File } | { status: 'rejected' };

/**
 * State of the current question: no question, a question without an order file, a question that
 * waits for the server, or the answer of the server.
 */
type QuestionState =
  | { status: 'none' }
  | { status: 'orderFileMissing' }
  | { status: 'asking' }
  | { status: 'answered'; answer: Answer };

/**
 * Keeps the state of one conversation about an order file. The parent `OrderAnalysisBoard`
 * provides it, so each board has its own conversation.
 */
@Service({ autoProvided: false })
export class Conversation {
  private readonly orderAnalysisApi = inject(OrderAnalysisApi);
  private readonly destroyRef = inject(DestroyRef);

  private readonly orderFileState = signal<OrderFileState>({ status: 'none' });
  private readonly questionState = signal<QuestionState>({ status: 'none' });

  private questionRequest: Subscription | undefined;

  readonly orderFileName = computed(() => {
    const orderFileState = this.orderFileState();
    return orderFileState.status === 'selected' ? orderFileState.file.name : null;
  });

  readonly isOrderFileRejected = computed(() => this.orderFileState().status === 'rejected');
  readonly isOrderFileMissing = computed(() => this.questionState().status === 'orderFileMissing');

  readonly answeredQuestion = computed(() => {
    const questionState = this.questionState();
    return questionState.status === 'answered' && questionState.answer.status === 'answered'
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

  /**
   * Selects the order file. The service rejects a file that does not end in ".csv". A rejected
   * file also removes the earlier order file. A new file starts a new conversation.
   *
   * @param file The file that the user selects.
   */
  selectOrderFile(file: File): void {
    this.orderFileState.set(
      isCsvFile(file) ? { status: 'selected', file } : { status: 'rejected' },
    );
    this.clearQuestion();
  }

  /** Removes the order file, the message about a rejected file and the answer. */
  removeOrderFile(): void {
    this.orderFileState.set({ status: 'none' });
    this.clearQuestion();
  }

  /**
   * Sends the question and the text of the order file to the server. Without an order file, the
   * service asks for one. A new question replaces the earlier question and its answer.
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

    this.questionState.set({ status: 'asking' });
    this.questionRequest = from(orderFileState.file.text())
      .pipe(
        switchMap((csv) => this.orderAnalysisApi.ask({ csv, question, earlierQuestions: [] })),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (answer) => this.questionState.set({ status: 'answered', answer }),
        // The error interceptor logs the error. #17 shows a message for each error.
        error: () => this.questionState.set({ status: 'none' }),
      });
  }

  private clearQuestion(): void {
    this.questionRequest?.unsubscribe();
    this.questionState.set({ status: 'none' });
  }
}

function isCsvFile(file: File): boolean {
  return file.name.toLowerCase().endsWith('.csv');
}
