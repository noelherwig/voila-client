import { Component, input } from '@angular/core';

/**
 * A question that waits for its answer: the question as a quote, and a line that tells what the user
 * waits for. For a slow answer, the line tells that the server can need a minute to start. The quote
 * looks the same as the quote of an answer card, because the card takes its place.
 */
@Component({
  selector: 'app-waiting-question',
  templateUrl: './waiting-question.html',
})
export class WaitingQuestion {
  readonly question = input.required<string>();
  readonly isAnswerSlow = input.required<boolean>();
}
