import {
  afterRenderEffect,
  Component,
  type ElementRef,
  inject,
  Injector,
  type OnInit,
  viewChildren,
} from '@angular/core';
import { Conversation } from '../conversation';
import { AnswerCard } from './answer-card/answer-card';
import { MissingDataExplanation } from './missing-data-explanation/missing-data-explanation';
import { OrderFilePicker } from './order-file-picker/order-file-picker';
import { OrderTable } from './order-table/order-table';
import { QuestionErrorMessage } from './question-error-message/question-error-message';
import { QuestionForm } from './question-form/question-form';

/**
 * The order analysis: it provides the conversation and shows its parts: the order file, its
 * orders, a card for each question with its answer, and the question field under the cards. An
 * answered question shows an answer card. An unsupported question shows its missing data. When the
 * server gives no answer, it shows the question error and adds no card.
 */
@Component({
  selector: 'app-order-analysis-board',
  imports: [
    AnswerCard,
    MissingDataExplanation,
    OrderFilePicker,
    OrderTable,
    QuestionErrorMessage,
    QuestionForm,
  ],
  providers: [Conversation],
  templateUrl: './order-analysis-board.html',
})
export class OrderAnalysisBoard implements OnInit {
  protected readonly conversation = inject(Conversation);
  private readonly injector = inject(Injector);

  private readonly conversationCards = viewChildren<ElementRef<HTMLElement>>('conversationCard');

  private shownCardCount = 0;

  /** Scrolls to each new card after it shows. The focus stays where it is. */
  ngOnInit(): void {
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
}
