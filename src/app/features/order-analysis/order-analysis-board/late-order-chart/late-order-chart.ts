import { Component, computed, input } from '@angular/core';
import { HLM_CHART_THEME, HlmChartImports } from '@spartan-ng/helm/chart';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { barX, defineChart, text } from '@tanstack/charts';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';
import { type Group, type GroupBy } from '../../order-analysis-api';

/** The height of one bar with its gap, in pixels. */
const BAR_ROW_HEIGHT = 48;

/** The space for the axis and its label below the bars, in pixels. */
const AXIS_HEIGHT = 64;

/**
 * The Dutch UI text of each grouping. The accessible name of the drawn chart needs the caption as
 * a string, so this text is not in the template. The API values only look like the UI text.
 */
const GROUPING_TEXTS: Record<GroupBy, { groupName: string; columnHeader: string }> = {
  vestiging: { groupName: 'vestiging', columnHeader: 'Vestiging' },
  vervoerder: { groupName: 'vervoerder', columnHeader: 'Vervoerder' },
};

/**
 * Shows the late count of each group in a horizontal bar chart. The first group is at the top. A
 * table with the same groups is the text alternative for screen readers.
 */
@Component({
  selector: 'app-late-order-chart',
  imports: [HlmChartImports, HlmTableImports],
  templateUrl: './late-order-chart.html',
})
export class LateOrderChart {
  readonly groups = input.required<Group[]>();
  readonly groupBy = input.required<GroupBy>();

  private readonly groupingTexts = computed(() => GROUPING_TEXTS[this.groupBy()]);

  protected readonly caption = computed(
    () => `Aantal te late orders per ${this.groupingTexts().groupName}`,
  );

  protected readonly groupColumnHeader = computed(() => this.groupingTexts().columnHeader);

  protected readonly chartOptions = computed(() => {
    const groups = this.groups();

    return {
      ariaLabel: this.caption(),
      height: groups.length * BAR_ROW_HEIGHT + AXIS_HEIGHT,
      definition: defineChart({
        marks: [
          barX(groups, { x: 'lateCount', y: 'name', radius: 4, inset: 8 }),
          text(groups, { x: 'lateCount', y: 'name', text: 'lateCount', anchor: 'start', dx: 6 }),
        ],
        scales: {
          x: {
            scale: scaleLinear,
            nice: true,
            grid: true,
            axis: { label: 'Aantal te late orders' },
          },
          y: { scale: scaleBand },
        },
        // Room for the label of the longest bar.
        margin: { right: 32 },
        theme: HLM_CHART_THEME,
      }),
    };
  });
}
