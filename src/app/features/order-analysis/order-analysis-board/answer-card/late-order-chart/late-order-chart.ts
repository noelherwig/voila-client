import { Component, computed, input } from '@angular/core';
import { HLM_CHART_THEME, HlmChartImports } from '@spartan-ng/helm/chart';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { barX, defineChart, text } from '@tanstack/charts';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { type Group, type GroupBy, type Metric } from '@open-api/voila-server';
import { GROUPING_TEXTS, METRIC_TEXTS } from '../../../answer-texts';

/** The height of one bar with its gap. */
const BAR_ROW_HEIGHT_PX = 40;

/** The thickness of a bar. The rest of its row is the gap to the next bar. */
const BAR_THICKNESS_PX = 24;

/** The size of the bar labels. */
const BAR_LABEL_SIZE_PX = 12;

/** The space between the end of a bar and its label, inside or outside the bar. */
const BAR_LABEL_GAP_PX = 8;

/**
 * The color of a label inside a bar. It contrasts with the first chart color, the color of the
 * bars, in the light and the dark theme.
 */
const INSIDE_BAR_LABEL_COLOR = 'var(--chart-1-foreground)';

/** The size of the group names, the size of the text in the card. */
const GROUP_NAME_SIZE_PX = 14;

/** The space between a group name and its bar. */
const GROUP_NAME_GAP_PX = 12;

/**
 * The estimated width of one character, in em: a part of the font size. The chart has no text
 * measurement, so it estimates the width of a label. The estimate is wide on purpose: a label
 * that only just fits goes outside its bar.
 */
const CHARACTER_EM = 0.6;

/**
 * The theme of the chart. The group names use the muted color of the theme, so the chart uses the
 * foreground color there. The muted color is too light for the names. The axis also makes its
 * labels transparent by default, so the chart sets their opacity to 1.
 */
const LATE_ORDER_CHART_THEME = { ...HLM_CHART_THEME, muted: HLM_CHART_THEME.foreground };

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

/** One group with the place of its label: inside or outside its bar. */
interface PlacedChartRow extends ChartRow {
  isBarLabelInside: boolean;
}

/**
 * Shows the metric of each group in a horizontal bar chart: the late count or the late percentage.
 * The late percentage also shows the late orders and the delivered orders. The first group is at
 * the top. A table with the same groups is the text alternative for screen readers. The chart
 * uses the caption only as its accessible name.
 *
 * Each bar shows its value, so the chart has no axis, no grid and no hover or keyboard focus. A
 * label is inside its bar when it fits there, and outside the bar when it does not fit. The label
 * of the longest bar always stays inside, because the chart has no room after the longest bar.
 * The chart places the labels again when its width changes.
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

  protected readonly chartRows = computed((): ChartRow[] =>
    this.groups().map((group) => toChartRow(group, this.metric())),
  );

  protected readonly chartOptions = computed(() => {
    const chartRows = this.chartRows();
    const longestValue = Math.max(0, ...chartRows.map((chartRow) => chartRow.value));
    const groupNameWidthPx =
      Math.max(
        0,
        ...chartRows.map((chartRow) => toTextWidthPx(chartRow.name, GROUP_NAME_SIZE_PX)),
      ) + GROUP_NAME_GAP_PX;

    return {
      ariaLabel: this.caption(),
      height: chartRows.length * BAR_ROW_HEIGHT_PX,
      definition: defineChart(
        ({ width }) => {
          const placedChartRows = chartRows.map((chartRow): PlacedChartRow => ({
            ...chartRow,
            isBarLabelInside: isBarLabelInside(chartRow, longestValue, width - groupNameWidthPx),
          }));

          return {
            marks: [
              barX(placedChartRows, {
                x: 'value',
                y: 'name',
                radius: 4,
                maxThickness: BAR_THICKNESS_PX,
              }),
              text(placedChartRows, {
                x: 'value',
                y: 'name',
                text: 'barLabel',
                fontSize: BAR_LABEL_SIZE_PX,
                anchor: (chartRow) => (chartRow.isBarLabelInside ? 'end' : 'start'),
                dx: (chartRow) =>
                  chartRow.isBarLabelInside ? -BAR_LABEL_GAP_PX : BAR_LABEL_GAP_PX,
                fill: (chartRow) =>
                  chartRow.isBarLabelInside ? INSIDE_BAR_LABEL_COLOR : HLM_CHART_THEME.foreground,
              }),
            ],
            scales: {
              x: { scale: scaleLinear, axis: false },
              y: {
                scale: scaleBand,
                axis: {
                  line: false,
                  ticks: { size: 0, padding: GROUP_NAME_GAP_PX },
                  tickLabels: { fontSize: GROUP_NAME_SIZE_PX, opacity: 1 },
                },
              },
            },
            theme: LATE_ORDER_CHART_THEME,
          };
        },
        { focus: false },
      ),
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

function isBarLabelInside(chartRow: ChartRow, longestValue: number, plotWidthPx: number): boolean {
  if (longestValue === 0) {
    return false;
  }

  if (chartRow.value === longestValue) {
    return true;
  }

  const barWidthPx = (chartRow.value / longestValue) * plotWidthPx;
  const barLabelWidthPx = toTextWidthPx(chartRow.barLabel, BAR_LABEL_SIZE_PX);

  return barWidthPx >= barLabelWidthPx + 2 * BAR_LABEL_GAP_PX;
}

function toTextWidthPx(textContent: string, fontSizePx: number): number {
  return textContent.length * fontSizePx * CHARACTER_EM;
}
