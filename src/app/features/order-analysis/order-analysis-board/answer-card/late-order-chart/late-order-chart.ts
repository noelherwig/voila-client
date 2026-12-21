import { Component, computed, input } from '@angular/core';
import { HLM_CHART_THEME, HlmChartImports } from '@spartan-ng/helm/chart';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { barX, defineChart, text } from '@tanstack/charts';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { type Group, type Metric } from '@open-api/voila-server';

/** A row holds one bar and the gap to the next bar. */
const BAR_ROW_HEIGHT_PX = 40;
const BAR_THICKNESS_PX = 24;

const BAR_LABEL_SIZE_PX = 12;
const BAR_LABEL_GAP_PX = 8;

/** The size of the text in the card. */
const GROUP_NAME_SIZE_PX = 14;
const GROUP_NAME_GAP_PX = 12;

/**
 * The estimated width of one character, in em: a part of the font size. The chart has no text
 * measurement, so it estimates the width of a label. The estimate is wide on purpose: a label
 * that only just fits goes outside its bar.
 */
const CHARACTER_EM = 0.6;

/**
 * The distance that moves a label down, in em. The chart centers the lowercase letters of a label
 * on its bar. The capitals and the digits are taller, so without this distance they look too high.
 */
const LABEL_SHIFT_EM = 0.1;

/**
 * The group names use the muted color of the theme. That color is too light for the names, so the
 * chart uses the foreground color there.
 */
const LATE_ORDER_CHART_THEME = { ...HLM_CHART_THEME, muted: HLM_CHART_THEME.foreground };

const ANSWER_BAR_COLOR = 'var(--primary)';
const ANSWER_BAR_LABEL_COLOR = 'var(--primary-foreground)';
const OTHER_BAR_COLOR = 'var(--chart-muted)';

/** The Dutch format of a percentage: "33,3" or "25". */
const PERCENTAGE_FORMAT = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 });

/** One group as the chart and the table show it. */
interface ChartRow {
  name: string;
  value: number;
  valueText: string;
  orderCountText: string | null;
  barLabel: string;
  isAnswer: boolean;
}

interface PlacedChartRow extends ChartRow {
  isBarLabelInside: boolean;
}

/**
 * Shows the metric of each group in a horizontal bar chart: the late count or the late percentage.
 * A table with the same groups is the text alternative for screen readers.
 *
 * Each bar shows its value, so the chart has no axis, no grid and no hover or keyboard focus. A
 * label is inside its bar when it fits there. The chart has no room after the longest bar, so its
 * label always stays inside.
 *
 * The bar of each answer group is highlighted, and the other bars are gray. When no group answers
 * the question, each bar is gray.
 */
@Component({
  selector: 'app-late-order-chart',
  imports: [HlmChartImports, HlmTableImports],
  templateUrl: './late-order-chart.html',
})
export class LateOrderChart {
  readonly caption = input.required<string>();
  readonly groups = input.required<Group[]>();
  readonly metric = input.required<Metric>();
  readonly groupColumnHeader = input.required<string>();
  readonly valueColumnHeader = input.required<string>();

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
                fill: (chartRow) => (chartRow.isAnswer ? ANSWER_BAR_COLOR : OTHER_BAR_COLOR),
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
                dy: BAR_LABEL_SIZE_PX * LABEL_SHIFT_EM,
                fill: (chartRow) =>
                  chartRow.isAnswer && chartRow.isBarLabelInside
                    ? ANSWER_BAR_LABEL_COLOR
                    : HLM_CHART_THEME.foreground,
              }),
            ],
            scales: {
              x: { scale: scaleLinear, axis: false },
              y: {
                scale: scaleBand,
                axis: {
                  line: false,
                  ticks: { size: 0, padding: GROUP_NAME_GAP_PX },
                  // The axis makes its labels transparent by default.
                  tickLabels: {
                    fontSize: GROUP_NAME_SIZE_PX,
                    dy: GROUP_NAME_SIZE_PX * LABEL_SHIFT_EM,
                    opacity: 1,
                  },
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
      isAnswer: group.isAnswer,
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
    isAnswer: group.isAnswer,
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
