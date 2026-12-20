import { afterNextRender, Component, input, output, signal } from '@angular/core';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';

/** Lets the user enter the access code. It rejects an empty code. */
@Component({
  selector: 'app-access-code-form',
  imports: [FormField, FormRoot, HlmButtonImports, HlmFieldImports, HlmInputImports],
  templateUrl: './access-code-form.html',
})
export class AccessCodeForm {
  readonly hasAccessCode = input.required<boolean>();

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
      // Only a user with a code opens the form on purpose. On the first visit the focus stays.
      if (this.hasAccessCode()) {
        this.accessCodeForm.accessCode().focusBoundControl();
      }
    });
  }
}
