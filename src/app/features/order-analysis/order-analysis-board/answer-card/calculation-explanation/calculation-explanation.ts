import { Component, input } from '@angular/core';

/**
 * Explains the calculation of an answer with the explanation of the server.
 */
@Component({
  selector: 'app-calculation-explanation',
  templateUrl: './calculation-explanation.html',
})
export class CalculationExplanation {
  readonly explanation = input.required<string>();
}
