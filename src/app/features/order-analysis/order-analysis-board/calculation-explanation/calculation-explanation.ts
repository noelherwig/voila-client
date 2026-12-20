import { Component, computed, input } from '@angular/core';

/**
 * Explains the calculation of an answer: the explanation of the server, the delivered orders that
 * count and the open orders that do not count. It hides the open orders when there are none.
 */
@Component({
  selector: 'app-calculation-explanation',
  templateUrl: './calculation-explanation.html',
})
export class CalculationExplanation {
  readonly explanation = input.required<string>();
  readonly deliveredOrderCount = input.required<number>();
  readonly openOrderCount = input.required<number>();

  protected readonly deliveredOrderText = computed(() =>
    toCountText(
      this.deliveredOrderCount(),
      'geleverde order telt mee',
      'geleverde orders tellen mee',
    ),
  );

  protected readonly openOrderText = computed(() => {
    const openOrderCount = this.openOrderCount();

    return openOrderCount === 0
      ? null
      : toCountText(openOrderCount, 'open order telt niet mee', 'open orders tellen niet mee');
  });
}

function toCountText(orderCount: number, singularText: string, pluralText: string): string {
  return `${orderCount.toString()} ${orderCount === 1 ? singularText : pluralText}`;
}
