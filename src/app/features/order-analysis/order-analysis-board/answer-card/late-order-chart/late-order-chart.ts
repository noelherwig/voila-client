import { Component, computed, input } from '@angular/core';
import { HLM_CHART_THEME, HlmChartImports } from '@spartan-ng/helm/chart';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { barX, defineChart, text } from '@tanstack/charts';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { type Group, type GroupBy, type Metric } from '@open-api/voila-server';
import { GROUPING_TEXTS, METRIC_TEXTS } from '../../../answer-texts';

/** The height of one bar with its gap. */
const BAR_ROW_HEIGHT_PX = 48;

/** The space for the axis and its label below the bars. */
const AXIS_HEIGHT_PX = 64;

/** The room to the right of the bars for the longest bar label of each metric. */
const BAR_LABEL_WIDTHS_PX: Record<Metric, number> = {
  late_count: 32,
  late_percentage: 120,
};

/** The Dutch format of a percentage: "33,3" or "25". The server rounds to one decimal. */
const PERCENTAGE_FORMAT = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 });

/** One group as the chart and the table show it. */
interface ChartRow {
  name: string;
  value: number;
  valueText: string;
  orderCountText: string | null;
  barLabel: string;
}

/**
 * Shows the metric of each group in a horizontal bar chart: the late count or the late percentage.
 * The late percentage also shows the late orders and the delivered orders. The first group is at
 * the top. A table with the same groups is the text alternative for screen readers. The chart
 * uses the caption only as its accessible name. The chart is static: each bar shows its value, so
 * the chart has no hover, no keyboard focus and no focus ring.
 */
@Component({
  selector: 'app-late-order-chart',
  imports: [HlmChartImports, HlmTableImports],
  templateUrl: './late-order-chart.html',
})
export class LateOrderChart {
  readonly caption = input.required<string>();
  readonly groups = input.required<Group[]>();
  readonly groupBy = input.required<GroupBy>();
  readonly metric = input.required<Metric>();

  private readonly groupingTexts = computed(() => GROUPING_TEXTS[this.groupBy()]);
  private readonly metricTexts = computed(() => METRIC_TEXTS[this.metric()]);

  protected readonly groupColumnHeader = computed(() => this.groupingTexts().columnHeader);
  protected readonly valueColumnHeader = computed(() => this.metricTexts().valueColumnHeader);
  protected readonly isOrderCountShown = computed(() => this.metric() === 'late_percentage');

  protected readonly chartRows = computed(() =>
    this.groups().map((group) => toChartRow(group, this.metric())),
  );

  protected readonly chartOptions = computed(() => {
    const chartRows = this.chartRows();
    const metricTexts = this.metricTexts();

    return {
      ariaLabel: this.caption(),
      height: chartRows.length * BAR_ROW_HEIGHT_PX + AXIS_HEIGHT_PX,
      definition: defineChart({
        marks: [
          barX(chartRows, { x: 'value', y: 'name', radius: 4, inset: 8 }),
          text(chartRows, { x: 'value', y: 'name', text: 'barLabel', anchor: 'start', dx: 6 }),
        ],
        scales: {
          x: {
            scale: scaleLinear,
            nice: true,
            grid: true,
            axis: { label: metricTexts.valueName },
          },
          y: { scale: scaleBand },
        },
        margin: { right: BAR_LABEL_WIDTHS_PX[this.metric()] },
        focus: false,
        theme: HLM_CHART_THEME,
      }),
    };
  });
}

function toChartRow(group: Group, metric: Metric): ChartRow {
  if (metric === 'late_count') {
    const valueText = group.lateCount.toString();

    return {
      name: group.name,
      value: group.lateCount,
      valueText,
      orderCountText: null,
      barLabel: valueText,
    };
  }

  const valueText = `${PERCENTAGE_FORMAT.format(group.latePercentage)}%`;
  const lateOfDeliveredText = `${group.lateCount.toString()} van ${group.deliveredCount.toString()}`;

  return {
    name: group.name,
    value: group.latePercentage,
    valueText,
    orderCountText: `${lateOfDeliveredText} orders`,
    barLabel: `${valueText} (${lateOfDeliveredText})`,
  };
}
