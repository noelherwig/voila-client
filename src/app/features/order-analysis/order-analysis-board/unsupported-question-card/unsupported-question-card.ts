import { Component, computed, input, output } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ExampleQuestions } from '../example-questions/example-questions';

/**
 * Shows an unsupported question: the question as a quote above a card. The top of the card tells
 * that the order file cannot answer the question, and which data is missing. It hides the missing
 * data when the server names none. The bottom shows example questions that the order file can
 * answer: one click asks an example question.
 */
@Component({
  selector: 'app-unsupported-question-card',
  imports: [ExampleQuestions, HlmCardImports],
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
