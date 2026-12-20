import { Component, input } from '@angular/core';

/**
 * Shows the earlier questions of the conversation, oldest first. The last question is the question
 * of the current answer.
 */
@Component({
  selector: 'app-earlier-question-list',
  templateUrl: './earlier-question-list.html',
})
export class EarlierQuestionList {
  readonly earlierQuestions = input.required<readonly string[]>();
}
