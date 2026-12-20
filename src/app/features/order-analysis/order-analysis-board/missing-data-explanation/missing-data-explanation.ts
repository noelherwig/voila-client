import { Component, computed, input } from '@angular/core';

/**
 * Explains why the order file cannot answer the question: the missing data and the explanation of
 * the server. It hides the list of missing data when the server names none.
 */
@Component({
  selector: 'app-missing-data-explanation',
  templateUrl: './missing-data-explanation.html',
})
export class MissingDataExplanation {
  readonly missingData = input.required<readonly string[]>();
  readonly explanation = input.required<string>();

  protected readonly hasMissingData = computed(() => this.missingData().length > 0);
}
