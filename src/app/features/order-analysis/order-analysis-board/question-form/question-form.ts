import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { form, FormField, FormRoot, readonly, submit } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUp, lucideSparkles } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { type FailedQuestion } from '../../conversation';

/**
 * Lets the user ask a question in Dutch about the order file, in a chat input. After the first
 * answer, it asks for a follow-up question. Before the first answer, it shows example questions:
 * one click asks an example question. Enter sends the question, and Shift+Enter adds a new line.
 * The field clears when the user sends the question. A failed question comes back in the field, so
 * the user can send it again. The send button stays disabled while the field is empty, as in other
 * chat inputs, so the field needs no error message. While a question waits for its answer, the user
 * cannot type or send a new question.
 */
@Component({
  selector: 'app-question-form',
  imports: [
    CdkTextareaAutosize,
    FormField,
    FormRoot,
    NgIcon,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputGroupImports,
  ],
  providers: [provideIcons({ lucideArrowUp, lucideSparkles })],
  templateUrl: './question-form.html',
})
export class QuestionForm {
  readonly hasEarlierQuestions = input.required<boolean>();
  readonly waitingQuestion = input.required<string | null>();
  readonly failedQuestion = input.required<FailedQuestion | null>();

  readonly questionAsked = output<string>();

  // An example question can also wait or fail. The field then keeps a different typed question.
  private readonly questionModel = linkedSignal<
    { waitingQuestion: string | null; failedQuestion: FailedQuestion | null },
    { question: string }
  >({
    source: () => ({
      waitingQuestion: this.waitingQuestion(),
      failedQuestion: this.failedQuestion(),
    }),
    computation: ({ waitingQuestion, failedQuestion }, previousModel) => {
      const typedQuestion = previousModel?.value.question ?? '';

      if (failedQuestion && typedQuestion.trim() === '') {
        return { question: failedQuestion.question };
      }

      return { question: typedQuestion.trim() === waitingQuestion ? '' : typedQuestion };
    },
  });

  protected readonly isAsking = computed(() => this.waitingQuestion() !== null);

  protected readonly questionForm = form(
    this.questionModel,
    (questionPath) => {
      readonly(questionPath.question, { when: () => this.isAsking() });
    },
    {
      submission: {
        action: (questionTree) => {
          this.questionAsked.emit(questionTree.question().value().trim());
          this.questionModel.set({ question: '' });
          return Promise.resolve();
        },
      },
    },
  );

  protected readonly canAskQuestion = computed(
    () => !this.isAsking() && this.questionModel().question.trim() !== '',
  );

  // An input method also sends Enter to end a composed word: that Enter must not send the question.
  protected submitOnEnter(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) {
      return;
    }

    event.preventDefault();

    if (this.canAskQuestion()) {
      void submit(this.questionForm);
    }
  }
}
