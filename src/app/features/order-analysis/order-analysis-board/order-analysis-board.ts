import { Component, inject } from '@angular/core';
import { Conversation } from '../conversation';
import { CalculationExplanation } from './calculation-explanation/calculation-explanation';
import { EarlierQuestionList } from './earlier-question-list/earlier-question-list';
import { LateOrderChart } from './late-order-chart/late-order-chart';
import { MissingDataExplanation } from './missing-data-explanation/missing-data-explanation';
import { OrderFilePicker } from './order-file-picker/order-file-picker';
import { OrderTable } from './order-table/order-table';
import { QuestionErrorMessage } from './question-error-message/question-error-message';
import { QuestionForm } from './question-form/question-form';

/**
 * The order analysis: it provides the conversation and shows its parts: the order file, its
 * orders, the earlier questions, the question, the chart of the answer and the explanation of the
 * calculation. For an unsupported question, it shows the missing data in place of the chart. When
 * the server gives no answer, it shows the question error.
 */
@Component({
  selector: 'app-order-analysis-board',
  imports: [
    CalculationExplanation,
    EarlierQuestionList,
    LateOrderChart,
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
