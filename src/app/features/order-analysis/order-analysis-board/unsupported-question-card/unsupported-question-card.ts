import { Component, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSparkles } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';

/**
 * Shows an unsupported question: the question as a quote above a card. The top of the card tells
 * that the order file cannot answer the question, and which data is missing. It hides the missing
 * data when the server names none. The bottom shows example questions that the order file can
 * answer: one click asks an example question.
 */
@Component({
  selector: 'app-unsupported-question-card',
  imports: [HlmButtonImports, HlmCardImports, NgIcon],
  providers: [provideIcons({ lucideSparkles })],
  templateUrl: './unsupported-question-card.html',
})
export class UnsupportedQuestionCard {
  readonly question = input.required<string>();
  readonly missingData = input.required<readonly string[]>();
  readonly hasExampleQuestions = input.required<boolean>();
  readonly isAsking = input.required<boolean>();

  readonly questionAsked = output<string>();

  protected readonly missingDataText = computed(() => this.missingData().join(', '));
}
