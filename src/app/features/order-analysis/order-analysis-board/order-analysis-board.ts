import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  inject,
  Injector,
  type OnInit,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideFileSpreadsheet } from '@ng-icons/lucide';
import { TABLET_WIDTH_QUERY } from '@shared/browser-tokens';
import { Conversation } from '../conversation';
import { AnswerCard } from './answer-card/answer-card';
import { HelpCard } from './help-card/help-card';
import { OrderFilePicker } from './order-file-picker/order-file-picker';
import { OrderFileStep } from './order-file-step/order-file-step';
import { QuestionErrorMessage } from './question-error-message/question-error-message';
import { QuestionForm } from './question-form/question-form';
import { UnsupportedQuestionCard } from './unsupported-question-card/unsupported-question-card';
import { WaitingQuestion } from './waiting-question/waiting-question';

/**
 * The order analysis: it provides the conversation and shows its parts. Without an order file, it
 * shows only the drop area.
 */
@Component({
  selector: 'app-order-analysis-board',
  imports: [
    NgIcon,
    AnswerCard,
    HelpCard,
    OrderFilePicker,
    OrderFileStep,
    QuestionErrorMessage,
    QuestionForm,
    UnsupportedQuestionCard,
    WaitingQuestion,
  ],
  providers: [Conversation, provideIcons({ lucideFileSpreadsheet })],
  templateUrl: './order-analysis-board.html',
})
export class OrderAnalysisBoard implements OnInit {
  protected readonly conversation = inject(Conversation);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly tabletWidthQuery = inject(TABLET_WIDTH_QUERY);

  private readonly conversationCards = viewChildren<ElementRef<HTMLElement>>('conversationCard');
  private readonly waitingQuestionStep = viewChild<ElementRef<HTMLElement>>('waitingQuestionStep');
  private readonly orderFilePicker = viewChild<OrderFilePicker>('orderFilePicker');

  private readonly isTabletWidth = signal(this.tabletWidthQuery.matches);

  private shownCardCount = 0;

  protected readonly sheetSide = computed(() => (this.isTabletWidth() ? 'right' : 'bottom'));

  protected readonly questionFieldNumber = computed(
    () => this.conversation.questionsWithAnswers().length + (this.conversation.isAsking() ? 2 : 1),
  );

  /**
   * Scrolls to the waiting question and to each new card after it shows. The focus stays where it
   * is. Follows the window width for the side of the orders panel.
   */
  ngOnInit(): void {
    const updateTabletWidth = (event: MediaQueryListEvent) => this.isTabletWidth.set(event.matches);
    this.tabletWidthQuery.addEventListener('change', updateTabletWidth);
    this.destroyRef.onDestroy(() =>
      this.tabletWidthQuery.removeEventListener('change', updateTabletWidth),
    );

    afterRenderEffect(
      () => {
        // Read both signals each time. The effect does not follow a signal that it skips.
        const conversationCards = this.conversationCards();
        const waitingQuestionStep = this.waitingQuestionStep();
        const newStep =
          conversationCards.length > this.shownCardCount
            ? conversationCards.at(-1)
            : waitingQuestionStep;
        newStep?.nativeElement.scrollIntoView({ block: 'start' });

        this.shownCardCount = conversationCards.length;
      },
      { injector: this.injector },
    );
  }

  // The drop area replaces the order file step only after the next render, so move the keyboard
  // focus then.
  protected removeOrderFile(): void {
    this.conversation.removeOrderFile();
    afterNextRender(() => this.orderFilePicker()?.focusChooseFileButton(), {
      injector: this.injector,
    });
  }
}
