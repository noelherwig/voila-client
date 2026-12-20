import { Component, inject } from '@angular/core';
import { Conversation } from '../conversation';
import { AnswerCard } from './answer-card/answer-card';
import { EarlierQuestionList } from './earlier-question-list/earlier-question-list';
import { MissingDataExplanation } from './missing-data-explanation/missing-data-explanation';
import { OrderFilePicker } from './order-file-picker/order-file-picker';
import { OrderTable } from './order-table/order-table';
import { QuestionErrorMessage } from './question-error-message/question-error-message';
import { QuestionForm } from './question-form/question-form';

/**
 * The order analysis: it provides the conversation and shows its parts: the order file, its
 * orders, the earlier questions, the question and the answer card. For an unsupported question, it
 * shows the missing data in place of the answer card. When the server gives no answer, it shows the
 * question error.
 */
@Component({
  selector: 'app-order-analysis-board',
  imports: [
    AnswerCard,
    EarlierQuestionList,
    MissingDataExplanation,
    OrderFilePicker,
    OrderTable,
    QuestionErrorMessage,
    QuestionForm,
  ],
  providers: [Conversation],
  templateUrl: './order-analysis-board.html',
})
export class OrderAnalysisBoard {
  protected readonly conversation = inject(Conversation);
}
