import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSparkles } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

/**
 * Shows a list of example questions: one click asks an example question. The parent shows the label
 * of the list and gives its ID. While a question waits for its answer, the user cannot choose one.
 */
@Component({
  selector: 'app-example-questions',
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideSparkles })],
  templateUrl: './example-questions.html',
})
export class ExampleQuestions {
  readonly labelId = input.required<string>();
  readonly questions = input.required<readonly string[]>();
  readonly variant = input.required<'secondary' | 'outline'>();
  readonly isAsking = input.required<boolean>();

  readonly questionAsked = output<string>();
}
