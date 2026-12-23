import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowUpRight,
  lucideChessKnight,
  lucideHash,
  lucidePercent,
  lucideStore,
  lucideTruck,
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';

/**
 * Shows the answer to a help question: the question as a quote above a card. The banner of the card
 * tells which questions the user can ask. Under the banner, one example question for each
 * combination of a grouping and a metric shows: one click asks an example question.
 */
@Component({
  selector: 'app-help-card',
  imports: [HlmButtonImports, HlmCardImports, NgIcon],
  providers: [
    provideIcons({
      lucideArrowUpRight,
      lucideChessKnight,
      lucideHash,
      lucidePercent,
      lucideStore,
      lucideTruck,
    }),
  ],
  templateUrl: './help-card.html',
})
export class HelpCard {
  readonly question = input.required<string>();
  readonly hasExampleQuestions = input.required<boolean>();
  readonly isAsking = input.required<boolean>();

  readonly questionAsked = output<string>();
}
