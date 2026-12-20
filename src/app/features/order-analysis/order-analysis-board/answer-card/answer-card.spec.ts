import { render, screen, within } from '@testing-library/angular';
import { type AnsweredQuestion } from '@open-api/voila-server';
import { AnswerCard } from './answer-card';

const LATE_ORDERS_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_count',
  groupBy: 'vestiging',
  groups: [
    { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15 },
    { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20 },
    { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40 },
  ],
  openOrderCount: 12,
  explanation:
    'Ik heb per vestiging het aantal te late leveringen berekend. De vestiging Utrecht heeft de meeste te late leveringen: 9 van 60.',
};

const LATE_PERCENTAGE_PER_CARRIER: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_percentage',
  groupBy: 'vervoerder',
  groups: [
    { name: 'PakketPlus', lateCount: 8, deliveredCount: 39, latePercentage: 20.5 },
    { name: 'Vlot Transport', lateCount: 6, deliveredCount: 28, latePercentage: 21.4 },
  ],
  openOrderCount: 12,
  explanation: 'Ik heb per vervoerder het percentage te late leveringen berekend.',
};

describe('AnswerCard', () => {
  describe('Heading', () => {
    it('should name the card after the late count per branch', async () => {
      await renderCard();

      expect(
        screen.getByRole('heading', { level: 2, name: 'Aantal te late orders per vestiging' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('region', { name: 'Aantal te late orders per vestiging' }),
      ).toBeInTheDocument();
    });

    it('should name the card after the late percentage per carrier', async () => {
      await renderCard({ answeredQuestion: LATE_PERCENTAGE_PER_CARRIER });

      expect(
        screen.getByRole('heading', { level: 2, name: 'Percentage te late orders per vervoerder' }),
      ).toBeInTheDocument();
    });
  });

  describe('Choice of the agent', () => {
    it('should show the late count per branch as the choice of the agent', async () => {
      await renderCard();

      expect(
        screen.getByText('AI-assistent koos: aantal te laat per vestiging'),
      ).toBeInTheDocument();
    });

    it('should show the late percentage per carrier as the choice of the agent', async () => {
      await renderCard({ answeredQuestion: LATE_PERCENTAGE_PER_CARRIER });

      expect(
        screen.getByText('AI-assistent koos: percentage te laat per vervoerder'),
      ).toBeInTheDocument();
    });
  });

  describe('Order counts', () => {
    it('should show the delivered orders of the answer', async () => {
      await renderCard({ deliveredOrderCount: 100 });

      expect(
        within(screen.getByRole('group', { name: 'Geleverd' })).getByText('100'),
      ).toBeInTheDocument();
    });

    it('should show the late orders of the answer', async () => {
      await renderCard({ lateOrderCount: 19 });

      expect(
        within(screen.getByRole('group', { name: 'Te laat' })).getByText('19'),
      ).toBeInTheDocument();
    });
  });

  describe('Chart', () => {
    it('should show the groups of the answer in a chart with the name of the card', async () => {
      await renderCard();

      const chart = screen.getByRole('figure', { name: 'Aantal te late orders per vestiging' });

      expect(within(chart).getByRole('rowheader', { name: 'Utrecht' })).toBeInTheDocument();
    });
  });

  describe('Explanation', () => {
    it('should show the explanation and the order counts of the calculation', async () => {
      await renderCard({ deliveredOrderCount: 100 });

      const explanation = screen.getByRole('region', { name: 'Uitleg' });

      expect(within(explanation).getByText(LATE_ORDERS_PER_BRANCH.explanation)).toBeInTheDocument();
      expect(within(explanation).getByText('100 geleverde orders tellen mee')).toBeInTheDocument();
      expect(within(explanation).getByText('12 open orders tellen niet mee')).toBeInTheDocument();
    });
  });
});

async function renderCard(
  inputs: {
    answeredQuestion?: AnsweredQuestion;
    deliveredOrderCount?: number;
    lateOrderCount?: number;
  } = {},
) {
  await render(AnswerCard, {
    inputs: {
      answeredQuestion: inputs.answeredQuestion ?? LATE_ORDERS_PER_BRANCH,
      deliveredOrderCount: inputs.deliveredOrderCount ?? 100,
      lateOrderCount: inputs.lateOrderCount ?? 19,
    },
  });
}
