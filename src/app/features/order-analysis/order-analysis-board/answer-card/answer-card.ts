import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSparkles } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { type AnsweredQuestion } from '@open-api/voila-server';
import { GROUPING_TEXTS, METRIC_TEXTS } from '../../answer-texts';
import { LateOrderChart } from './late-order-chart/late-order-chart';

/**
 * Shows an answered question in one card: the question as the heading, the choice of the agent, the
 * explanation of the calculation with the orders that count, and the chart. The heading and the
 * choice together show how the agent read the question. The explanation answers the question in
 * words, and the chart shows the proof.
 */
@Component({
  selector: 'app-answer-card',
  imports: [HlmBadgeImports, HlmCardImports, NgIcon, LateOrderChart],
  providers: [provideIcons({ lucideSparkles })],
  templateUrl: './answer-card.html',
})
export class AnswerCard {
  readonly question = input.required<string>();
  readonly answeredQuestion = input.required<AnsweredQuestion>();
  readonly deliveredOrderCount = input.required<number>();

  private readonly metricTexts = computed(() => METRIC_TEXTS[this.answeredQuestion().metric]);
  private readonly groupingTexts = computed(() => GROUPING_TEXTS[this.answeredQuestion().groupBy]);

  protected readonly caption = computed(
    () => `${this.metricTexts().valueName} per ${this.groupingTexts().groupName}`,
  );

  protected readonly choiceName = computed(
    () => `${this.metricTexts().choiceName} per ${this.groupingTexts().groupName}`,
  );

  private readonly orderCountText = computed(() => {
    const deliveredOrderText = `Op basis van ${toCountText(this.deliveredOrderCount(), 'geleverde order', 'geleverde orders')}.`;
    const openOrderCount = this.answeredQuestion().openOrderCount;

    return openOrderCount === 0
      ? deliveredOrderText
      : `${deliveredOrderText} ${toCountText(openOrderCount, 'open order telt', 'open orders tellen')} niet mee.`;
  });

  protected readonly explanationText = computed(
    () => `${this.answeredQuestion().explanation} ${this.orderCountText()}`,
  );
}

function toCountText(orderCount: number, singularText: string, pluralText: string): string {
  return `${orderCount.toString()} ${orderCount === 1 ? singularText : pluralText}`;
}
