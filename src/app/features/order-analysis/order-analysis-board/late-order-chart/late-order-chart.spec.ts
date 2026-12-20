import { render, screen, within } from '@testing-library/angular';
import { type Group, type GroupBy } from '../../order-analysis-api';
import { LateOrderChart } from './late-order-chart';

const BRANCH_GROUPS: Group[] = [
  { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15 },
  { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20 },
  { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40 },
];

describe('LateOrderChart', () => {
  describe('Caption', () => {
    it('should name the chart after the late orders per branch', async () => {
      await renderChart({ groupBy: 'vestiging' });

      expect(
        screen.getByRole('figure', { name: 'Aantal te late orders per vestiging' }),
      ).toBeInTheDocument();
    });

    it('should name the chart after the late orders per carrier', async () => {
      await renderChart({ groupBy: 'vervoerder' });

      expect(
        screen.getByRole('figure', { name: 'Aantal te late orders per vervoerder' }),
      ).toBeInTheDocument();
    });

    it('should give the drawn chart the same accessible name', async () => {
      await renderChart({ groupBy: 'vestiging' });

      expect(
        screen.getByRole('img', { name: 'Aantal te late orders per vestiging' }),
      ).toBeInTheDocument();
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
          { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40 },
          { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15 },
        ],
      });

      expect(getGroupRows().map(([groupName]) => groupName)).toEqual(['Zwolle', 'Utrecht']);
    });

    it('should name the group column after the branch', async () => {
      await renderChart({ groupBy: 'vestiging' });

      expect(screen.getByRole('columnheader', { name: 'Vestiging' })).toBeInTheDocument();
    });

    it('should name the group column after the carrier', async () => {
      await renderChart({ groupBy: 'vervoerder' });

      expect(screen.getByRole('columnheader', { name: 'Vervoerder' })).toBeInTheDocument();
    });

    it('should show a single group', async () => {
      await renderChart({ groups: [BRANCH_GROUPS[0]!] });

      expect(getGroupRows()).toEqual([['Utrecht', '9']]);
    });

    it('should show groups without late orders', async () => {
      await renderChart({
        groups: [{ name: 'Utrecht', lateCount: 0, deliveredCount: 60, latePercentage: 0 }],
      });

      expect(getGroupRows()).toEqual([['Utrecht', '0']]);
    });
  });
});

async function renderChart(inputs: { groups?: Group[]; groupBy?: GroupBy } = {}) {
  await render(LateOrderChart, {
    inputs: { groups: inputs.groups ?? BRANCH_GROUPS, groupBy: inputs.groupBy ?? 'vestiging' },
  });
}

function getGroupRows(): string[][] {
  const [, ...groupRows] = within(screen.getByRole('table')).getAllByRole('row');

  return groupRows.map((groupRow) => [
    within(groupRow).getByRole('rowheader').textContent.trim(),
    within(groupRow).getByRole('cell').textContent.trim(),
  ]);
}
