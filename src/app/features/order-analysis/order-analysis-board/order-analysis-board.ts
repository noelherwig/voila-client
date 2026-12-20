import {
  afterNextRender,
  Component,
  computed,
  type ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { AccessCodeForm } from '@core/access-code/access-code-form/access-code-form';
import { AccessCodeStore } from '@core/access-code/access-code-store';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { Conversation } from '../conversation';
import { CalculationExplanation } from './calculation-explanation/calculation-explanation';
import { EarlierQuestionList } from './earlier-question-list/earlier-question-list';
import { LateOrderChart } from './late-order-chart/late-order-chart';
import { MissingDataExplanation } from './missing-data-explanation/missing-data-explanation';
import { OrderFilePicker } from './order-file-picker/order-file-picker';
import { QuestionErrorMessage } from './question-error-message/question-error-message';
import { QuestionForm } from './question-form/question-form';

/**
 * The order analysis: it provides the conversation and shows its parts: the order file, the
 * earlier questions, the question, the chart of the answer and the explanation of the calculation.
 * For an unsupported question, it shows the missing data in place of the chart. When the server
 * gives no answer, it shows the question error. It asks for the access code until the user saves
 * one.
 */
@Component({
  selector: 'app-order-analysis-board',
  imports: [
    AccessCodeForm,
    CalculationExplanation,
    EarlierQuestionList,
    HlmButtonImports,
    LateOrderChart,
    MissingDataExplanation,
    OrderFilePicker,
    QuestionErrorMessage,
    QuestionForm,
  ],
  providers: [Conversation],
  templateUrl: './order-analysis-board.html',
})
export class OrderAnalysisBoard {
  protected readonly conversation = inject(Conversation);
  protected readonly accessCodeStore = inject(AccessCodeStore);
  private readonly injector = inject(Injector);

  private readonly isChangingAccessCode = signal(false);

  protected readonly isAccessCodeFormShown = computed(
    () => !this.accessCodeStore.hasAccessCode() || this.isChangingAccessCode(),
  );

  private readonly changeAccessCodeButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('changeAccessCodeButton');

  protected openAccessCodeForm(): void {
    this.isChangingAccessCode.set(true);
  }

  protected saveAccessCode(accessCode: string): void {
    this.accessCodeStore.saveAccessCode(accessCode);
    this.closeAccessCodeForm();
  }

  protected closeAccessCodeForm(): void {
    this.isChangingAccessCode.set(false);
    // The form disappears with the keyboard focus in it. Keep the focus at the access code.
    afterNextRender(() => this.changeAccessCodeButton().nativeElement.focus(), {
      injector: this.injector,
    });
  }
}
