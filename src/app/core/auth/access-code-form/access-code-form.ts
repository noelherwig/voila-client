import { afterNextRender, Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { AccessCodeStore } from '../access-code-store';

/**
 * Lets the user log in with the access code. It rejects an empty code. It saves the code and opens
 * the dashboard. It tells the user when the server rejected the earlier code.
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
  protected readonly accessCodeStore = inject(AccessCodeStore);
  private readonly router = inject(Router);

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
        action: async (accessCodeTree) => {
          this.accessCodeStore.saveAccessCode(accessCodeTree.accessCode().value().trim());
          await this.router.navigateByUrl('/');
        },
        onInvalid: (accessCodeTree) => accessCodeTree.accessCode().focusBoundControl(),
      },
    },
  );

  constructor() {
    // The login page has one task, so the field gets the focus at once.
    afterNextRender(() => this.accessCodeForm.accessCode().focusBoundControl());
  }
}
