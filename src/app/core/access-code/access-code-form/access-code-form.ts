import { afterNextRender, Component, input, output, signal } from '@angular/core';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

/**
 * Lets the user enter the access code. It rejects an empty code. It tells the user when the server
 * rejected the earlier code.
 */
@Component({
  selector: 'app-access-code-form',
  imports: [
    FormField,
    FormRoot,
    NgIcon,
    HlmAlertImports,
    HlmButtonImports,
    HlmFieldImports,
    HlmInputImports,
  ],
  providers: [provideIcons({ lucideCircleAlert })],
  templateUrl: './access-code-form.html',
})
export class AccessCodeForm {
  readonly hasAccessCode = input.required<boolean>();
  readonly isAccessCodeRejected = input.required<boolean>();

  readonly accessCodeSaved = output<string>();
  readonly changeCancelled = output();

  private readonly accessCodeModel = signal({ accessCode: '' });

  protected readonly accessCodeForm = form(
    this.accessCodeModel,
    (schemaPath) => {
      required(schemaPath.accessCode);
      validate(schemaPath.accessCode, ({ value }) =>
        value().trim() === '' ? { kind: 'blank' } : null,
      );
    },
    {
      submission: {
        action: (accessCodeTree) => {
          this.accessCodeSaved.emit(accessCodeTree.accessCode().value().trim());
          return Promise.resolve();
        },
        onInvalid: (accessCodeTree) => accessCodeTree.accessCode().focusBoundControl(),
      },
    },
  );

  constructor() {
    afterNextRender(() => {
      // A user with a code opens the form on purpose. After a rejection, the button that had the
      // focus disappears. On the first visit the focus stays.
      if (this.hasAccessCode() || this.isAccessCodeRejected()) {
        this.accessCodeForm.accessCode().focusBoundControl();
      }
    });
  }
}
