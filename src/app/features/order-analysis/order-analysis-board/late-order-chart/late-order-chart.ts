import { Component, computed, input } from '@angular/core';
import { HLM_CHART_THEME, HlmChartImports } from '@spartan-ng/helm/chart';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { barX, defineChart, text } from '@tanstack/charts';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { type Group, type GroupBy, type Metric } from '@open-api/voila-server';

/** The height of one bar with its gap. */
const BAR_ROW_HEIGHT_PX = 48;

/** The space for the axis and its label below the bars. */
const AXIS_HEIGHT_PX = 64;

/**
 * The Dutch UI text of each grouping. The accessible name of the drawn chart needs the caption as
 * a string, so this text is not in the template. The API values only look like the UI text.
 */
const GROUPING_TEXTS: Record<GroupBy, { groupName: string; columnHeader: string }> = {
  vestiging: { groupName: 'vestiging', columnHeader: 'Vestiging' },
  vervoerder: { groupName: 'vervoerder', columnHeader: 'Vervoerder' },
};

/**
 * The Dutch UI text of each metric, and the room to the right of the bars for the longest label.
 */
const METRIC_TEXTS: Record<
  Metric,
  { valueName: string; valueColumnHeader: string; barLabelWidthPx: number }
> = {
  late_count: {
    valueName: 'Aantal te late orders',
    valueColumnHeader: 'Aantal te laat',
    barLabelWidthPx: 32,
  },
  late_percentage: {
    valueName: 'Percentage te late orders',
    valueColumnHeader: 'Percentage te laat',
    barLabelWidthPx: 176,
  },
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
 * the top. A table with the same groups is the text alternative for screen readers.
 */
@Component({
  selector: 'app-late-order-chart',
  imports: [HlmChartImports, HlmTableImports],
  templateUrl: './late-order-chart.html',
})
export class LateOrderChart {
  readonly groups = input.required<Group[]>();
  readonly groupBy = input.required<GroupBy>();
  readonly metric = input.required<Metric>();

  private readonly groupingTexts = computed(() => GROUPING_TEXTS[this.groupBy()]);
  private readonly metricTexts = computed(() => METRIC_TEXTS[this.metric()]);

  protected readonly caption = computed(
    () => `${this.metricTexts().valueName} per ${this.groupingTexts().groupName}`,
  );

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
        margin: { right: metricTexts.barLabelWidthPx },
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
  const orderCountText = `${group.lateCount.toString()} van ${group.deliveredCount.toString()} orders`;

  return {
    name: group.name,
    value: group.latePercentage,
    valueText,
    orderCountText,
    barLabel: `${valueText} · ${orderCountText}`,
  };
}
