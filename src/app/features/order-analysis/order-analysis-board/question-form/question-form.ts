import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { form, FormField, FormRoot, readonly, submit } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUp, lucideClock, lucideSparkles } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

/**
 * Lets the user ask a question in Dutch about the order file, in a chat input. After the first
 * answer, it asks for a follow-up question. Before the first answer, it shows example questions:
 * one click asks an example question. Enter sends the question, and Shift+Enter adds a new line.
 * The question stays in the field until its answer shows, so the user can send it again after an
 * error. The send button stays disabled while the field is empty, as in other chat inputs, so the
 * field needs no error message. While a question waits for its answer, the user cannot change or
 * send the question, and a spinner shows. For a slow answer, it tells the user that the server can
 * need a minute to start.
 */
@Component({
  selector: 'app-question-form',
  imports: [
    CdkTextareaAutosize,
    FormField,
    FormRoot,
    NgIcon,
    HlmAlertImports,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputGroupImports,
    HlmSpinnerImports,
  ],
  providers: [provideIcons({ lucideArrowUp, lucideClock, lucideSparkles })],
  templateUrl: './question-form.html',
})
export class QuestionForm {
  readonly earlierQuestions = input.required<readonly string[]>();
  readonly isAsking = input.required<boolean>();
  readonly isAnswerSlow = input.required<boolean>();

  readonly questionAsked = output<string>();

  // Each answer adds an earlier question. The field then clears, but it keeps a typed question when
  // the answer belongs to an example question.
  private readonly questionModel = linkedSignal<readonly string[], { question: string }>({
    source: this.earlierQuestions,
    computation: (earlierQuestions, previousModel) =>
      previousModel && previousModel.value.question.trim() !== earlierQuestions.at(-1)
        ? previousModel.value
        : { question: '' },
  });

  protected readonly questionForm = form(
    this.questionModel,
    (questionPath) => {
      readonly(questionPath.question, { when: () => this.isAsking() });
    },
    {
      submission: {
        action: (questionTree) => {
          this.questionAsked.emit(questionTree.question().value().trim());
          return Promise.resolve();
        },
      },
    },
  );

  protected readonly hasEarlierQuestions = computed(() => this.earlierQuestions().length > 0);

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
