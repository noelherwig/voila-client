import { queryByAttribute, render, screen, within } from '@testing-library/angular';
import { type Group, type Metric } from '@open-api/voila-server';
import { LateOrderChart } from './late-order-chart';

const BRANCH_GROUPS: Group[] = [
  { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15, isAnswer: true },
  { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20, isAnswer: false },
  { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40, isAnswer: false },
];

const BRANCH_GROUPS_BY_PERCENTAGE: Group[] = [
  { name: 'Zwolle', lateCount: 3, deliveredCount: 12, latePercentage: 25, isAnswer: false },
  { name: 'Eindhoven', lateCount: 1, deliveredCount: 3, latePercentage: 33.3, isAnswer: false },
  { name: 'Utrecht', lateCount: 0, deliveredCount: 40, latePercentage: 0, isAnswer: false },
];

const BRANCH_GROUPS_WITH_SHORT_BAR: Group[] = [
  { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40, isAnswer: false },
  { name: 'Eindhoven', lateCount: 1, deliveredCount: 30, latePercentage: 3.3, isAnswer: false },
];

const ANSWER_BAR_COLOR = 'var(--primary)';
const OTHER_BAR_COLOR = 'var(--chart-muted)';

const NARROW_CHART_WIDTH_PX = 300;

const TOO_NARROW_CHART_WIDTH_PX = 120;

describe('LateOrderChart', () => {
  describe('Caption', () => {
    it('should name the chart after its caption', async () => {
      await renderChart({ caption: 'Percentage te late orders per vervoerder' });

      expect(
        screen.getByRole('figure', { name: 'Percentage te late orders per vervoerder' }),
      ).toBeInTheDocument();
    });

    it('should give the drawn chart the same accessible name', async () => {
      await renderChart({ caption: 'Aantal te late orders per vestiging' });

      expect(
        screen.getByRole('img', { name: 'Aantal te late orders per vestiging' }),
      ).toBeInTheDocument();
    });

    it('should give the table of the groups the same name', async () => {
      await renderChart({ caption: 'Aantal te late orders per vestiging' });

      expect(
        screen.getByRole('table', { name: 'Aantal te late orders per vestiging' }),
      ).toBeInTheDocument();
    });
  });

  describe('Summary', () => {
    it('should link the chart to the element with its description', async () => {
      await renderChart({ descriptionId: 'answer-card-summary' });

      expect(screen.getByRole('figure')).toHaveAttribute('aria-describedby', 'answer-card-summary');
    });
  });

  describe('Answer bars', () => {
    it('should highlight the bar of the answer group', async () => {
      await renderChart();

      expect(getBar('Utrecht')).toHaveAttribute('fill', ANSWER_BAR_COLOR);
    });

    it('should show the bars of the other groups in gray', async () => {
      await renderChart();

      expect(getBar('Eindhoven')).toHaveAttribute('fill', OTHER_BAR_COLOR);
      expect(getBar('Zwolle')).toHaveAttribute('fill', OTHER_BAR_COLOR);
    });

    it('should highlight the bar of each answer group of a tie', async () => {
      await renderChart({
        groups: [
          { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15, isAnswer: true },
          { name: 'Zwolle', lateCount: 9, deliveredCount: 45, latePercentage: 20, isAnswer: true },
          {
            name: 'Eindhoven',
            lateCount: 6,
            deliveredCount: 30,
            latePercentage: 20,
            isAnswer: false,
          },
        ],
      });

      expect(getBar('Utrecht')).toHaveAttribute('fill', ANSWER_BAR_COLOR);
      expect(getBar('Zwolle')).toHaveAttribute('fill', ANSWER_BAR_COLOR);
      expect(getBar('Eindhoven')).toHaveAttribute('fill', OTHER_BAR_COLOR);
    });

    it('should highlight the bar of the lowest group when it answers the question', async () => {
      await renderChart({
        groups: [
          {
            name: 'Utrecht',
            lateCount: 9,
            deliveredCount: 60,
            latePercentage: 15,
            isAnswer: false,
          },
          {
            name: 'Eindhoven',
            lateCount: 6,
            deliveredCount: 30,
            latePercentage: 20,
            isAnswer: false,
          },
          { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40, isAnswer: true },
        ],
      });

      expect(getBar('Zwolle')).toHaveAttribute('fill', ANSWER_BAR_COLOR);
      expect(getBar('Utrecht')).toHaveAttribute('fill', OTHER_BAR_COLOR);
    });

    it('should show all bars in gray when no group answers the question', async () => {
      await renderChart({ groups: BRANCH_GROUPS_BY_PERCENTAGE });

      expect(getBar('Zwolle')).toHaveAttribute('fill', OTHER_BAR_COLOR);
      expect(getBar('Eindhoven')).toHaveAttribute('fill', OTHER_BAR_COLOR);
      expect(getBar('Utrecht')).toHaveAttribute('fill', OTHER_BAR_COLOR);
    });

    it('should show the label inside an answer bar in the text color of that bar', async () => {
      await renderChart();
      const barLabel = within(screen.getByRole('img')).getByText('9');

      expect(barLabel).toHaveAttribute('text-anchor', 'end');
      expect(barLabel).toHaveAttribute('fill', 'var(--primary-foreground)');
    });

    it('should show the label outside an answer bar in the foreground color', async () => {
      await renderChart({
        metric: 'late_percentage',
        groups: [
          { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40, isAnswer: false },
          {
            name: 'Utrecht',
            lateCount: 2,
            deliveredCount: 60,
            latePercentage: 3.3,
            isAnswer: true,
          },
        ],
      });
      const barLabel = within(screen.getByRole('img')).getByText('3,3% (2 van 60)');

      expect(barLabel).toHaveAttribute('text-anchor', 'start');
      expect(barLabel).toHaveAttribute('fill', 'var(--foreground)');
    });

    it('should show the label inside a gray bar in the foreground color', async () => {
      await renderChart();
      const barLabel = within(screen.getByRole('img')).getByText('6');

      expect(barLabel).toHaveAttribute('text-anchor', 'end');
      expect(barLabel).toHaveAttribute('fill', 'var(--foreground)');
    });
  });

  describe('Static chart', () => {
    it('should keep the drawn chart out of the tab order, because each bar shows its value', async () => {
      await renderChart();

      expect(screen.getByRole('img')).toHaveAttribute('tabindex', '-1');
    });
  });

  describe('Bar labels', () => {
    it('should show no axis, because each bar shows its value', async () => {
      await renderChart({ metric: 'late_count' });

      expect(
        within(screen.getByRole('img')).queryByText('Aantal te late orders'),
      ).not.toBeInTheDocument();
    });

    it('should put the label inside the longest bar', async () => {
      await renderChart();

      expect(within(screen.getByRole('img')).getByText('9')).toHaveAttribute('text-anchor', 'end');
    });

    it('should put the label inside a shorter bar when the label fits', async () => {
      await renderChart({ metric: 'late_percentage' });

      expect(within(screen.getByRole('img')).getByText('15% (9 van 60)')).toHaveAttribute(
        'text-anchor',
        'end',
      );
    });

    it('should put the label outside a bar when the label does not fit', async () => {
      await renderChart({ metric: 'late_percentage', groups: BRANCH_GROUPS_WITH_SHORT_BAR });

      expect(within(screen.getByRole('img')).getByText('3,3% (1 van 30)')).toHaveAttribute(
        'text-anchor',
        'start',
      );
    });

    it('should put the label outside a bar when a narrow chart has no room for it', async () => {
      setChartWidth(NARROW_CHART_WIDTH_PX);
      await renderChart({ metric: 'late_percentage' });

      expect(within(screen.getByRole('img')).getByText('15% (9 van 60)')).toHaveAttribute(
        'text-anchor',
        'start',
      );
    });

    it('should keep the label inside the longest bar when a narrow chart has no room for it', async () => {
      setChartWidth(TOO_NARROW_CHART_WIDTH_PX);
      await renderChart({ metric: 'late_percentage' });

      expect(within(screen.getByRole('img')).getByText('40% (4 van 10)')).toHaveAttribute(
        'text-anchor',
        'end',
      );
    });

    it('should put the labels outside the bars when no group has late orders', async () => {
      await renderChart({
        groups: [
          { name: 'Utrecht', lateCount: 0, deliveredCount: 60, latePercentage: 0, isAnswer: false },
        ],
      });

      expect(within(screen.getByRole('img')).getByText('0')).toHaveAttribute(
        'text-anchor',
        'start',
      );
    });
  });

  describe('Groups', () => {
    it('should show the late count of each group', async () => {
      await renderChart();

      expect(getGroupRows()).toEqual([
        ['Utrecht', '9'],
        ['Eindhoven', '6'],
        ['Zwolle', '4'],
      ]);
    });

    it('should keep the order of the groups', async () => {
      await renderChart({
        groups: [
          { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40, isAnswer: false },
          {
            name: 'Utrecht',
            lateCount: 9,
            deliveredCount: 60,
            latePercentage: 15,
            isAnswer: false,
          },
        ],
      });

      expect(getGroupRows().map(([groupName]) => groupName)).toEqual(['Zwolle', 'Utrecht']);
    });

    it('should name the group column after its header', async () => {
      await renderChart({ groupColumnHeader: 'Vervoerder' });

      expect(screen.getByRole('columnheader', { name: 'Vervoerder' })).toBeInTheDocument();
    });

    it('should name the value column after its header', async () => {
      await renderChart({ valueColumnHeader: 'Percentage te laat' });

      expect(screen.getByRole('columnheader', { name: 'Percentage te laat' })).toBeInTheDocument();
    });

    it('should show a single group', async () => {
      await renderChart({ groups: [BRANCH_GROUPS[0]!] });

      expect(getGroupRows()).toEqual([['Utrecht', '9']]);
    });

    it('should show groups without late orders', async () => {
      await renderChart({
        groups: [
          { name: 'Utrecht', lateCount: 0, deliveredCount: 60, latePercentage: 0, isAnswer: false },
        ],
      });

      expect(getGroupRows()).toEqual([['Utrecht', '0']]);
    });

    it('should show the late count next to each bar', async () => {
      await renderChart();

      expect(within(screen.getByRole('img')).getByText('9')).toBeInTheDocument();
    });
  });

  describe('Late percentage', () => {
    it('should show the late percentage and the order count of each group', async () => {
      await renderChart({ metric: 'late_percentage', groups: BRANCH_GROUPS_BY_PERCENTAGE });

      expect(getGroupRows()).toEqual([
        ['Zwolle', '25%', '3 van 12 orders'],
        ['Eindhoven', '33,3%', '1 van 3 orders'],
        ['Utrecht', '0%', '0 van 40 orders'],
      ]);
    });

    it('should show an order count column for the late percentage', async () => {
      await renderChart({ metric: 'late_percentage', groups: BRANCH_GROUPS_BY_PERCENTAGE });

      expect(screen.getByRole('columnheader', { name: 'Orders' })).toBeInTheDocument();
    });

    it('should show the late percentage and the order count next to each bar', async () => {
      await renderChart({ metric: 'late_percentage', groups: BRANCH_GROUPS_BY_PERCENTAGE });

      expect(within(screen.getByRole('img')).getByText('25% (3 van 12)')).toBeInTheDocument();
    });

    it('should show no order count column for the late count', async () => {
      await renderChart({ metric: 'late_count' });

      expect(screen.queryByRole('columnheader', { name: 'Orders' })).not.toBeInTheDocument();
    });
  });
});

async function renderChart(
  inputs: {
    caption?: string;
    descriptionId?: string;
    groups?: Group[];
    metric?: Metric;
    groupColumnHeader?: string;
    valueColumnHeader?: string;
  } = {},
) {
  await render(LateOrderChart, {
    inputs: {
      caption: inputs.caption ?? 'Aantal te late orders per vestiging',
      descriptionId: inputs.descriptionId ?? 'answer-card-summary',
      groups: inputs.groups ?? BRANCH_GROUPS,
      metric: inputs.metric ?? 'late_count',
      groupColumnHeader: inputs.groupColumnHeader ?? 'Vestiging',
      valueColumnHeader: inputs.valueColumnHeader ?? 'Aantal te laat',
    },
  });
}

function setChartWidth(chartWidthPx: number) {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    DOMRect.fromRect({ width: chartWidthPx, height: 0 }),
  );
}

// A bar has no role and no name. TanStack Charts gives each bar a key that ends in its group name.
function getBar(groupName: string): HTMLElement {
  const bar = queryByAttribute(
    'data-ts-key',
    screen.getByRole('img'),
    (barKey) => barKey.startsWith('bar-x-') && barKey.endsWith(`:${groupName}`),
  );

  if (!bar) {
    throw new Error(`The chart has no bar for the group "${groupName}".`);
  }

  return bar;
}

function getGroupRows(): string[][] {
  const [, ...groupRows] = within(screen.getByRole('table')).getAllByRole('row');

  return groupRows.map((groupRow) => [
    within(groupRow).getByRole('rowheader').textContent.trim(),
    ...within(groupRow)
      .getAllByRole('cell')
      .map((cell) => cell.textContent.trim()),
  ]);
}
