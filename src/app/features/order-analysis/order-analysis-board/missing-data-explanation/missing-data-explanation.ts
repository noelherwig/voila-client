import { Component, computed, input } from '@angular/core';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';

/** The number of the next card. Each card then has a unique id for its heading. */
let nextMissingDataCardNumber = 0;

/**
 * Shows an unsupported question in one card: the question as the heading, the missing data and the
 * explanation of the server. It hides the list of missing data when the server names none.
 */
@Component({
  selector: 'app-missing-data-explanation',
  imports: [HlmBadgeImports, HlmCardImports],
  templateUrl: './missing-data-explanation.html',
})
export class MissingDataExplanation {
  readonly question = input.required<string>();
  readonly missingData = input.required<readonly string[]>();
  readonly explanation = input.required<string>();

  protected readonly headingId = `missing-data-heading-${(nextMissingDataCardNumber++).toString()}`;

  protected readonly hasMissingData = computed(() => this.missingData().length > 0);
}
