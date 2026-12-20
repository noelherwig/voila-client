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

/** The space between the end of a bar and its label, inside or outside the bar. */
const BAR_LABEL_GAP_PX = 8;

/**
 * The color of a label inside a bar. It contrasts with the first chart color, the color of the
 * bars, in the light and the dark theme.
 */
const INSIDE_BAR_LABEL_COLOR = 'var(--chart-1-foreground)';

/** The Dutch format of a percentage: "33,3" or "25". The server rounds to one decimal. */
const PERCENTAGE_FORMAT = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 });

/** One group as the chart and the table show it. */
interface ChartRow {
  name: string;
  value: number;
  valueText: string;
  orderCountText: string | null;
  barLabel: string;
  isBarLabelInside: boolean;
}

/**
 * Shows the metric of each group in a horizontal bar chart: the late count or the late percentage.
 * The late percentage also shows the late orders and the delivered orders. The first group is at
 * the top. A table with the same groups is the text alternative for screen readers. The chart
 * uses the caption only as its accessible name.
 *
 * Each bar shows its value, so the chart has no axis, no grid and no hover or keyboard focus. The
 * label is inside a bar of half the longest bar or more, and outside a shorter bar. A short bar
 * has room for its label, so the bars use the full width.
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

  protected readonly chartRows = computed((): ChartRow[] => {
    const groupRows = this.groups().map((group) => toGroupRow(group, this.metric()));
    const longestValue = Math.max(0, ...groupRows.map((groupRow) => groupRow.value));

    return groupRows.map((groupRow) => ({
      ...groupRow,
      isBarLabelInside: longestValue > 0 && groupRow.value >= longestValue / 2,
    }));
  });

  protected readonly chartOptions = computed(() => {
    const chartRows = this.chartRows();

    return {
      ariaLabel: this.caption(),
      height: chartRows.length * BAR_ROW_HEIGHT_PX,
      definition: defineChart({
        marks: [
          barX(chartRows, { x: 'value', y: 'name', radius: 4, inset: 8 }),
          text(chartRows, {
            x: 'value',
            y: 'name',
            text: 'barLabel',
            anchor: (chartRow) => (chartRow.isBarLabelInside ? 'end' : 'start'),
            dx: (chartRow) => (chartRow.isBarLabelInside ? -BAR_LABEL_GAP_PX : BAR_LABEL_GAP_PX),
            fill: (chartRow) =>
              chartRow.isBarLabelInside ? INSIDE_BAR_LABEL_COLOR : HLM_CHART_THEME.foreground,
          }),
        ],
        scales: {
          x: { scale: scaleLinear, axis: false },
          y: { scale: scaleBand },
        },
        focus: false,
        theme: HLM_CHART_THEME,
      }),
    };
  });
}

function toGroupRow(group: Group, metric: Metric): Omit<ChartRow, 'isBarLabelInside'> {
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
