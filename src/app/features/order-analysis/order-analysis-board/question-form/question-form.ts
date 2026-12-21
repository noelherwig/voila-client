import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { Component, computed, input, output, signal } from '@angular/core';
import { form, FormField, FormRoot, submit } from '@angular/forms/signals';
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
 * After each question, it clears the field. The send button stays disabled while the field is
 * empty, as in other chat inputs, so the field needs no error message. While a question waits for
 * its answer, it also disables the send button and shows a spinner. For a slow answer, it tells the
 * user that the server can need a minute to start.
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
  readonly hasEarlierQuestions = input.required<boolean>();
  readonly isAsking = input.required<boolean>();
  readonly isAnswerSlow = input.required<boolean>();

  readonly questionAsked = output<string>();

  private readonly questionModel = signal({ question: '' });

  // The field has no validation rule: an invalid field shows a red border, and the field shows no
  // error. The disabled send button stops an empty question.
  protected readonly questionForm = form(this.questionModel, {
    submission: {
      action: (questionTree) => {
        this.questionAsked.emit(questionTree.question().value().trim());
        this.questionModel.set({ question: '' });
        return Promise.resolve();
      },
    },
  });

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
