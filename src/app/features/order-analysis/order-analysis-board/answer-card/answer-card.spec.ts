import { render, screen, within } from '@testing-library/angular';
import { type AnsweredQuestion } from '@open-api/voila-server';
import { AnswerCard } from './answer-card';

const QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';

const LATE_ORDERS_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_count',
  groupBy: 'vestiging',
  groups: [
    { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15, isAnswer: true },
    { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20, isAnswer: false },
    { name: 'Zwolle', lateCount: 4, deliveredCount: 10, latePercentage: 40, isAnswer: false },
  ],
  openOrderCount: 12,
  summary: 'Utrecht heeft de meeste te late orders: 9 van 60.',
  explanation:
    'Per vestiging is het aantal te late orders geteld. Een order is te laat als de werkelijke leverdatum na de beloofde leverdatum ligt.',
};

const LATE_PERCENTAGE_PER_CARRIER: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_percentage',
  groupBy: 'vervoerder',
  groups: [
    { name: 'PakketPlus', lateCount: 8, deliveredCount: 39, latePercentage: 20.5, isAnswer: false },
    {
      name: 'Vlot Transport',
      lateCount: 6,
      deliveredCount: 28,
      latePercentage: 21.4,
      isAnswer: true,
    },
  ],
  openOrderCount: 12,
  summary: 'Vlot Transport heeft het hoogste percentage te laat: 21,4% (6 van 28 orders).',
  explanation:
    'Per vervoerder is het percentage te late orders berekend: de te late orders gedeeld door de geleverde orders van die vervoerder.',
};

describe('AnswerCard', () => {
  describe('Heading', () => {
    it('should show the question as the heading above the card', async () => {
      await renderCard();

      expect(screen.getByRole('heading', { level: 2, name: QUESTION })).toBeInTheDocument();
      expect(screen.getByRole('region', { name: QUESTION })).toBeInTheDocument();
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

  describe('Summary', () => {
    it('should show the summary of the server', async () => {
      await renderCard();

      expect(screen.getByText(LATE_ORDERS_PER_BRANCH.summary)).toBeInTheDocument();
    });

    it('should describe the chart with the summary', async () => {
      await renderCard();

      expect(
        screen.getByRole('figure', { description: LATE_ORDERS_PER_BRANCH.summary }),
      ).toBeInTheDocument();
    });
  });

  describe('Chart', () => {
    it('should name the chart after the late count per branch', async () => {
      await renderCard();

      const chart = screen.getByRole('figure', { name: 'Aantal te late orders per vestiging' });

      expect(within(chart).getByRole('rowheader', { name: 'Utrecht' })).toBeInTheDocument();
    });

    it('should name the chart after the late percentage per carrier', async () => {
      await renderCard({ answeredQuestion: LATE_PERCENTAGE_PER_CARRIER });

      expect(
        screen.getByRole('figure', { name: 'Percentage te late orders per vervoerder' }),
      ).toBeInTheDocument();
    });

    it('should name the columns of the chart after the branch and the late count', async () => {
      await renderCard();

      expect(screen.getByRole('columnheader', { name: 'Vestiging' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Aantal te laat' })).toBeInTheDocument();
    });

    it('should name the columns of the chart after the carrier and the late percentage', async () => {
      await renderCard({ answeredQuestion: LATE_PERCENTAGE_PER_CARRIER });

      expect(screen.getByRole('columnheader', { name: 'Vervoerder' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Percentage te laat' })).toBeInTheDocument();
    });
  });

  describe('Explanation', () => {
    it('should show the explanation of the server', async () => {
      await renderCard();

      expect(screen.getByText(LATE_ORDERS_PER_BRANCH.explanation)).toBeInTheDocument();
    });
  });

  describe('Orders that count', () => {
    it('should show the delivered orders and the open orders', async () => {
      await renderCard({ deliveredOrderCount: 100 });

      expect(
        screen.getByText('Op basis van 100 geleverde orders. 12 open orders tellen niet mee.'),
      ).toBeInTheDocument();
    });

    it('should use the singular form for one delivered order and one open order', async () => {
      await renderCard({
        answeredQuestion: { ...LATE_ORDERS_PER_BRANCH, openOrderCount: 1 },
        deliveredOrderCount: 1,
      });

      expect(
        screen.getByText('Op basis van 1 geleverde order. 1 open order telt niet mee.'),
      ).toBeInTheDocument();
    });

    it('should use the plural form for no delivered orders', async () => {
      await renderCard({ deliveredOrderCount: 0 });

      expect(screen.getByText(/^Op basis van 0 geleverde orders\. /)).toBeInTheDocument();
    });

    it('should hide the open orders when the order file has none', async () => {
      await renderCard({
        answeredQuestion: { ...LATE_ORDERS_PER_BRANCH, openOrderCount: 0 },
        deliveredOrderCount: 100,
      });

      expect(screen.getByText('Op basis van 100 geleverde orders.')).toBeInTheDocument();
    });
  });
});

async function renderCard(
  inputs: {
    answeredQuestion?: AnsweredQuestion;
    deliveredOrderCount?: number;
  } = {},
) {
  await render(AnswerCard, {
    inputs: {
      question: QUESTION,
      answeredQuestion: inputs.answeredQuestion ?? LATE_ORDERS_PER_BRANCH,
      deliveredOrderCount: inputs.deliveredOrderCount ?? 100,
    },
  });
}
