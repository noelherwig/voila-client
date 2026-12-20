import { Component, computed, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSparkles } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { type AnsweredQuestion } from '@open-api/voila-server';
import { GROUPING_TEXTS, METRIC_TEXTS } from '../../answer-texts';
import { CalculationExplanation } from './calculation-explanation/calculation-explanation';
import { LateOrderChart } from './late-order-chart/late-order-chart';

/**
 * Shows an answered question in one card: the metric and the grouping as the heading, the choice of
 * the agent, the delivered orders and the late orders of the answer, the chart and the explanation
 * of the calculation.
 */
@Component({
  selector: 'app-answer-card',
  imports: [HlmBadgeImports, HlmCardImports, NgIcon, CalculationExplanation, LateOrderChart],
  providers: [provideIcons({ lucideSparkles })],
  templateUrl: './answer-card.html',
})
export class AnswerCard {
  readonly answeredQuestion = input.required<AnsweredQuestion>();
  readonly deliveredOrderCount = input.required<number>();
  readonly lateOrderCount = input.required<number>();

  private readonly metricTexts = computed(() => METRIC_TEXTS[this.answeredQuestion().metric]);
  private readonly groupingTexts = computed(() => GROUPING_TEXTS[this.answeredQuestion().groupBy]);

  protected readonly caption = computed(
    () => `${this.metricTexts().valueName} per ${this.groupingTexts().groupName}`,
  );

  protected readonly choiceName = computed(
    () => `${this.metricTexts().choiceName} per ${this.groupingTexts().groupName}`,
  );
}
