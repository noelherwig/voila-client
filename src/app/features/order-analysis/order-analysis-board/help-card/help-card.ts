import { Component, input, output } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ExampleQuestions } from '../example-questions/example-questions';

/**
 * Shows the answer to a help question: the question as a quote above a card. The top of the card
 * tells which questions the user can ask. The bottom shows example questions: one click asks an
 * example question.
 */
@Component({
  selector: 'app-help-card',
  imports: [ExampleQuestions, HlmCardImports],
  templateUrl: './help-card.html',
})
export class HelpCard {
  readonly question = input.required<string>();
  readonly hasExampleQuestions = input.required<boolean>();
  readonly isAsking = input.required<boolean>();

  readonly questionAsked = output<string>();
}
