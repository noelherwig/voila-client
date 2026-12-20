import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { Component, input, output, signal } from '@angular/core';
import { form, FormField, FormRoot, required, submit, validate } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUp, lucideClock } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';

/**
 * Lets the user ask a question in Dutch about the order file, in a chat input. After the first
 * answer, it asks for a follow-up question. Enter sends the question, and Shift+Enter adds a new
 * line. It rejects an empty question. While a question waits for its answer, it disables the send
 * button and shows a spinner. For a slow answer, it tells the user that the server can need a
 * minute to start.
 */
@Component({
  selector: 'app-question-form',
  imports: [
    CdkTextareaAutosize,
    FormField,
    FormRoot,
    NgIcon,
    HlmAlertImports,
    HlmFieldImports,
    HlmInputGroupImports,
    HlmSpinnerImports,
  ],
  providers: [provideIcons({ lucideArrowUp, lucideClock })],
  templateUrl: './question-form.html',
})
export class QuestionForm {
  readonly hasEarlierQuestions = input.required<boolean>();
  readonly isAsking = input.required<boolean>();
  readonly isAnswerSlow = input.required<boolean>();

  readonly questionAsked = output<string>();

  private readonly questionModel = signal({ question: '' });

  protected readonly questionForm = form(
    this.questionModel,
    (schemaPath) => {
      required(schemaPath.question);
      validate(schemaPath.question, ({ value }) =>
        value().trim() === '' ? { kind: 'blank' } : null,
      );
    },
    {
      submission: {
        action: (questionTree) => {
          this.questionAsked.emit(questionTree.question().value().trim());
          return Promise.resolve();
        },
        onInvalid: (questionTree) => questionTree.question().focusBoundControl(),
      },
    },
  );

  // An input method also sends Enter to end a composed word: that Enter must not send the question.
  protected submitOnEnter(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) {
      return;
    }

    event.preventDefault();

    if (!this.isAsking()) {
      void submit(this.questionForm);
    }
  }
}
