import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInfo, lucideSparkles } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { type AnsweredQuestion, type GroupBy, type Metric } from '@open-api/voila-server';
import { LateOrderChart } from './late-order-chart/late-order-chart';

/** The number of the next answer card. Each card then has unique ids for its heading and summary. */
let nextAnswerCardNumber = 0;

/**
 * The Dutch UI text of each metric. The card builds its texts from the metric of the answer, so
 * this text is not in the template. The drawn chart also needs its accessible name as a string.
 */
const METRIC_TEXTS: Record<
  Metric,
  { valueName: string; valueColumnHeader: string; choiceName: string }
> = {
  late_count: {
    valueName: 'Aantal te late orders',
    valueColumnHeader: 'Aantal te laat',
    choiceName: 'aantal te laat',
  },
  late_percentage: {
    valueName: 'Percentage te late orders',
    valueColumnHeader: 'Percentage te laat',
    choiceName: 'percentage te laat',
  },
};

/** The Dutch UI text of each grouping. The API values only look like the UI text. */
const GROUPING_TEXTS: Record<GroupBy, { groupName: string; columnHeader: string }> = {
  vestiging: { groupName: 'vestiging', columnHeader: 'Vestiging' },
  vervoerder: { groupName: 'vervoerder', columnHeader: 'Vervoerder' },
};

/**
 * Shows an answered question in one card: the question as the heading, the choice of the agent, the
 * summary, the chart and the explanation. The heading and the choice together show how the agent
 * read the question. The chart is the figure of the summary.
 */
@Component({
  selector: 'app-answer-card',
  imports: [HlmBadgeImports, HlmCardImports, NgIcon, LateOrderChart],
  providers: [provideIcons({ lucideInfo, lucideSparkles })],
  templateUrl: './answer-card.html',
})
export class AnswerCard {
  readonly question = input.required<string>();
  readonly answeredQuestion = input.required<AnsweredQuestion>();
  readonly deliveredOrderCount = input.required<number>();

  private readonly answerCardNumber = (nextAnswerCardNumber++).toString();

  protected readonly headingId = `answer-card-heading-${this.answerCardNumber}`;
  protected readonly summaryId = `answer-card-summary-${this.answerCardNumber}`;

  private readonly metricTexts = computed(() => METRIC_TEXTS[this.answeredQuestion().metric]);
  private readonly groupingTexts = computed(() => GROUPING_TEXTS[this.answeredQuestion().groupBy]);

  protected readonly caption = computed(
    () => `${this.metricTexts().valueName} per ${this.groupingTexts().groupName}`,
  );

  protected readonly choiceName = computed(
    () => `${this.metricTexts().choiceName} per ${this.groupingTexts().groupName}`,
  );

  protected readonly groupColumnHeader = computed(() => this.groupingTexts().columnHeader);
  protected readonly valueColumnHeader = computed(() => this.metricTexts().valueColumnHeader);

  protected readonly orderCountText = computed(() => {
    const deliveredOrderText = `Op basis van ${toCountText(this.deliveredOrderCount(), 'geleverde order', 'geleverde orders')}.`;
    const openOrderCount = this.answeredQuestion().openOrderCount;

    return openOrderCount === 0
      ? deliveredOrderText
      : `${deliveredOrderText} ${toCountText(openOrderCount, 'open order telt', 'open orders tellen')} niet mee.`;
  });
}

function toCountText(orderCount: number, singularText: string, pluralText: string): string {
  return `${orderCount.toString()} ${orderCount === 1 ? singularText : pluralText}`;
}
