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
import { MissingDataExplanation } from './missing-data-explanation/missing-data-explanation';
import { OrderFilePicker } from './order-file-picker/order-file-picker';
import { OrderFileStep } from './order-file-step/order-file-step';
import { QuestionErrorMessage } from './question-error-message/question-error-message';
import { QuestionForm } from './question-form/question-form';

/**
 * The order analysis: it provides the conversation and shows its parts. Without an order file, it
 * shows the drop area. With an order file, the conversation starts with the order file, then a card
 * for each question with its answer, and the question field under the cards. An answered question
 * shows an answer card. An unsupported question shows its missing data. When the server gives no
 * answer, it shows the question error and adds no card.
 */
@Component({
  selector: 'app-order-analysis-board',
  imports: [
    NgIcon,
    AnswerCard,
    MissingDataExplanation,
    OrderFilePicker,
    OrderFileStep,
    QuestionErrorMessage,
    QuestionForm,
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
  private readonly orderFilePicker = viewChild<OrderFilePicker>('orderFilePicker');

  private readonly isTabletWidth = signal(this.tabletWidthQuery.matches);

  private shownCardCount = 0;

  // The orders panel opens from the right on a tablet or a desktop, and from the bottom on a phone.
  protected readonly sheetSide = computed(() => (this.isTabletWidth() ? 'right' : 'bottom'));

  /**
   * Scrolls to each new card after it shows. The focus stays where it is. Follows the window width
   * for the side of the orders panel.
   */
  ngOnInit(): void {
    const updateTabletWidth = (event: MediaQueryListEvent) => this.isTabletWidth.set(event.matches);
    this.tabletWidthQuery.addEventListener('change', updateTabletWidth);
    this.destroyRef.onDestroy(() =>
      this.tabletWidthQuery.removeEventListener('change', updateTabletWidth),
    );

    afterRenderEffect(
      () => {
        const conversationCards = this.conversationCards();

        if (conversationCards.length > this.shownCardCount) {
          conversationCards.at(-1)?.nativeElement.scrollIntoView({ block: 'start' });
        }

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
