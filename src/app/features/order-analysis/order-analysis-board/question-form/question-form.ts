import { Component, input, output, signal } from '@angular/core';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideClock } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmSpinnerImports } from '@spartan-ng/helm/spinner';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';

/**
 * Lets the user ask a question in Dutch about the order file. It rejects an empty question. While
 * a question waits for its answer, it disables the button and shows a spinner. For a slow answer,
 * it tells the user that the server can need a minute to start.
 */
@Component({
  selector: 'app-question-form',
  imports: [
    FormField,
    FormRoot,
    NgIcon,
    HlmAlertImports,
    HlmButtonImports,
    HlmFieldImports,
    HlmSpinnerImports,
    HlmTextareaImports,
  ],
  providers: [provideIcons({ lucideCircleAlert, lucideClock })],
  templateUrl: './question-form.html',
})
export class QuestionForm {
  readonly isOrderFileMissing = input.required<boolean>();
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
}
