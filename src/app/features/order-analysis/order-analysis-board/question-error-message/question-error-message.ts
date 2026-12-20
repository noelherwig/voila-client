import { Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { type QuestionError } from '../../conversation';

/**
 * Tells the user why the server gave no answer: the Dutch message of the server, a server that
 * cannot be reached, or a general message for an unknown error.
 */
@Component({
  selector: 'app-question-error-message',
  imports: [NgIcon, HlmAlertImports],
  providers: [provideIcons({ lucideCircleAlert })],
  templateUrl: './question-error-message.html',
})
export class QuestionErrorMessage {
  readonly questionError = input.required<QuestionError>();
}
