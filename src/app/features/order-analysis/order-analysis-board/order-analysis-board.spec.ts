import { HttpErrorResponse } from '@angular/common/http';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import {
  type Answer,
  type AnsweredQuestion,
  type AskRequest,
  type UnsupportedQuestion,
} from '@open-api/voila-server';
import { NEVER, type Observable, of, throwError } from 'rxjs';
import { OrderAnalysisApi } from '../order-analysis-api';
import { OrderAnalysisBoard } from './order-analysis-board';

const QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';

const LATE_ORDERS_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_count',
  groupBy: 'vestiging',
  groups: [
    { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15, isAnswer: true },
    { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20, isAnswer: false },
  ],
  openOrderCount: 12,
  summary: 'Utrecht heeft de meeste te late orders: 9 van 60.',
  explanation:
    'Per vestiging is het aantal te late orders geteld. Een order is te laat als de werkelijke leverdatum na de beloofde leverdatum ligt.',
};

const LATE_PERCENTAGE_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_percentage',
  groupBy: 'vestiging',
  groups: [
    { name: 'Zwolle', lateCount: 3, deliveredCount: 12, latePercentage: 25, isAnswer: true },
    { name: 'Eindhoven', lateCount: 4, deliveredCount: 20, latePercentage: 20, isAnswer: false },
  ],
  openOrderCount: 12,
  summary: 'Zwolle heeft het hoogste percentage te laat: 25% (3 van 12 orders).',
  explanation:
    'Per vestiging is het percentage te late orders berekend: de te late orders gedeeld door de geleverde orders van die vestiging. Een order is te laat als de werkelijke leverdatum na de beloofde leverdatum ligt.',
};

const FOLLOW_UP_QUESTION =
  'En bij welke vestiging is het percentage te late leveringen het hoogst?';

const REVENUE_QUESTION = 'Wat is de omzet per vestiging?';

const MISSING_REVENUE: UnsupportedQuestion = {
  status: 'unsupported',
  missingData: ['omzet per order'],
  explanation: 'Deze vraag is niet te beantwoorden met dit bestand. Er ontbreekt: omzet per order.',
};

describe('OrderAnalysisBoard', () => {
  describe('Question field', () => {
    it('should not show the question field before the user selects an order file', async () => {
      await renderBoard();

      expect(screen.queryByLabelText('Stel een vraag over je orders')).not.toBeInTheDocument();
    });

    it('should show the question field after the user selects an order file', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      expect(screen.getByLabelText('Stel een vraag over je orders')).toBeInTheDocument();
    });
  });

  describe('Question', () => {
    it('should show the late orders of the answer in the chart', async () => {
      const user = userEvent.setup();
      const { askSpy } = await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const chart = await screen.findByRole('figure', {
        name: 'Aantal te late orders per vestiging',
      });

      expect(within(chart).getByRole('rowheader', { name: 'Utrecht' })).toBeInTheDocument();
      expect(askSpy).toHaveBeenCalledWith(expect.objectContaining({ question: QUESTION }));
    });

    it('should show the late percentage when the agent chooses it', async () => {
      const user = userEvent.setup();
      await renderBoard({
        answer: LATE_PERCENTAGE_PER_BRANCH,
      });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const chart = await screen.findByRole('figure', {
        name: 'Percentage te late orders per vestiging',
      });

      expect(within(chart).getByRole('cell', { name: '3 van 12 orders' })).toBeInTheDocument();
    });

    it('should explain the calculation of the answer in the answer card', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const answerCard = await screen.findByRole('region', { name: QUESTION });

      expect(within(answerCard).getByText(LATE_ORDERS_PER_BRANCH.explanation)).toBeInTheDocument();
    });

    it('should show the orders of the order file that count in the answer card', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const answerCard = await screen.findByRole('region', { name: QUESTION });

      expect(
        within(answerCard).getByText(
          'Op basis van 90 geleverde orders. 12 open orders tellen niet mee.',
        ),
      ).toBeInTheDocument();
    });

    it('should show the question and the choice of the agent in the answer card', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const answerCard = await screen.findByRole('region', { name: QUESTION });

      expect(
        within(answerCard).getByText('AI-assistent koos: aantal te laat per vestiging'),
      ).toBeInTheDocument();
    });

    it('should show the missing data and the explanation in place of a chart', async () => {
      const user = userEvent.setup();
      await renderBoard({ answer: MISSING_REVENUE });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), REVENUE_QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const unsupportedQuestion = await screen.findByRole('region', { name: REVENUE_QUESTION });

      expect(within(unsupportedQuestion).getByText('omzet per order')).toBeInTheDocument();
      expect(
        within(unsupportedQuestion).getByText(MISSING_REVENUE.explanation),
      ).toBeInTheDocument();
      expect(screen.queryByRole('figure')).not.toBeInTheDocument();
      expect(screen.queryByText(/^AI-assistent koos:/)).not.toBeInTheDocument();
    });

    it('should show the message of the server after an error', async () => {
      const user = userEvent.setup();
      await renderBoard({
        serverAnswer: throwError(
          () =>
            new HttpErrorResponse({
              status: 429,
              error: { error: 'Te veel vragen. Probeer het over een uur opnieuw.' },
            }),
        ),
      });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const questionErrorMessage = await screen.findByRole('alert');

      expect(questionErrorMessage).toHaveTextContent(
        'Te veel vragen. Probeer het over een uur opnieuw.',
      );
    });

    it('should disable the button "Vraag stellen" while the question waits', async () => {
      const user = userEvent.setup();
      await renderBoard({ serverAnswer: NEVER });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeDisabled();
      expect(screen.getByRole('status', { name: 'Antwoord laden' })).toBeInTheDocument();
    });

    it('should show no chart before the user asks a question', async () => {
      await renderBoard();

      expect(screen.queryByRole('figure')).not.toBeInTheDocument();
    });
  });

  describe('Slow answer', () => {
    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should show that the server starts when the answer is slow', async () => {
      const user = userEvent.setup({ advanceTimers: (delay) => vi.advanceTimersByTime(delay) });
      await renderBoard({ serverAnswer: NEVER });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), QUESTION);
      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      await vi.advanceTimersByTimeAsync(5000);
      const slowAnswerMessage = await screen.findByRole('alert');

      expect(slowAnswerMessage).toHaveTextContent('De server start op. Dit kan een minuut duren.');
    });
  });

  describe('Order file', () => {
    it('should show the name of the selected order file', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      expect(screen.getByRole('group', { name: 'Gekozen CSV-bestand' })).toHaveTextContent(
        'orders.csv',
      );
    });

    it('should hide the order file after the user removes it', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

      expect(screen.queryByRole('group', { name: 'Gekozen CSV-bestand' })).not.toBeInTheDocument();
    });

    it('should show a message for a file that is not a CSV file', async () => {
      // The user can choose "All files" in the file dialog. The browser then ignores "accept".
      const user = userEvent.setup({ applyAccept: false });
      await renderBoard();

      await user.upload(getOrderFileInput(), createFile('orders.xlsx'));

      expect(screen.getByRole('alert')).toHaveTextContent('Kies een CSV-bestand.');
    });
  });

  describe('Orders', () => {
    it('should show no table of orders before the user selects an order file', async () => {
      await renderBoard();

      expect(screen.queryByRole('table', { name: 'Orders' })).not.toBeInTheDocument();
    });

    it('should show the orders of the selected order file in a table', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.upload(
        getOrderFileInput(),
        new File(['vestiging,vervoerder\nUtrecht,BoxKoerier\n'], 'orders.csv', {
          type: 'text/csv',
        }),
      );
      const orderTable = await screen.findByRole('table', { name: 'Orders' });

      expect(within(orderTable).getByRole('columnheader', { name: 'Vestiging' })).toBeVisible();
      expect(within(orderTable).getByRole('cell', { name: 'BoxKoerier' })).toBeVisible();
    });

    it('should hide the table of orders after the user removes the order file', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await screen.findByRole('table', { name: 'Orders' });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

      expect(screen.queryByRole('table', { name: 'Orders' })).not.toBeInTheDocument();
    });
  });

  describe('Conversation', () => {
    it('should keep the first answer card after a follow-up question', async () => {
      const user = userEvent.setup();
      await renderBoard({ answers: [LATE_ORDERS_PER_BRANCH, LATE_PERCENTAGE_PER_BRANCH] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      await askQuestion(user, FOLLOW_UP_QUESTION);
      const followUpAnswerCard = await screen.findByRole('region', { name: FOLLOW_UP_QUESTION });

      expect(
        within(screen.getByRole('region', { name: QUESTION })).getByRole('figure', {
          name: 'Aantal te late orders per vestiging',
        }),
      ).toBeInTheDocument();
      expect(
        within(followUpAnswerCard).getByRole('figure', {
          name: 'Percentage te late orders per vestiging',
        }),
      ).toBeInTheDocument();
    });

    it('should show no conversation before the first question', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      expect(screen.queryByRole('list', { name: 'Gesprek' })).not.toBeInTheDocument();
    });

    it('should show the answer card as a step of the conversation', async () => {
      const user = userEvent.setup();
      await renderBoard({ answers: [LATE_ORDERS_PER_BRANCH] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });
      const conversationList = screen.getByRole('list', { name: 'Gesprek' });

      expect(within(conversationList).getByRole('region', { name: QUESTION })).toBeInTheDocument();
    });

    it('should show the question field under the conversation', async () => {
      const user = userEvent.setup();
      await renderBoard({ answers: [LATE_ORDERS_PER_BRANCH] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });
      const conversationList = screen.getByRole('list', { name: 'Gesprek' });
      const questionField = screen.getByRole('textbox', { name: 'Stel een vervolgvraag' });

      expect(conversationList.compareDocumentPosition(questionField)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it('should show the newest answer card under the earlier answer card', async () => {
      const user = userEvent.setup();
      await renderBoard({ answers: [LATE_ORDERS_PER_BRANCH, LATE_PERCENTAGE_PER_BRANCH] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      const firstAnswerCard = await screen.findByRole('region', { name: QUESTION });

      await askQuestion(user, FOLLOW_UP_QUESTION);
      const followUpAnswerCard = await screen.findByRole('region', { name: FOLLOW_UP_QUESTION });

      expect(firstAnswerCard.compareDocumentPosition(followUpAnswerCard)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it('should keep an unsupported question after an answered question', async () => {
      const user = userEvent.setup();
      await renderBoard({ answers: [LATE_ORDERS_PER_BRANCH, MISSING_REVENUE] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      await askQuestion(user, REVENUE_QUESTION);
      const unsupportedQuestion = await screen.findByRole('region', { name: REVENUE_QUESTION });

      expect(within(unsupportedQuestion).getByText('Niet te beantwoorden')).toBeInTheDocument();
      expect(screen.getByRole('region', { name: QUESTION })).toBeInTheDocument();
    });

    it('should ask for a follow-up question after the first answer', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      expect(screen.getByLabelText('Stel een vervolgvraag')).toBeInTheDocument();
    });

    it('should keep the earlier answer card after a question error', async () => {
      const user = userEvent.setup();
      await renderBoard({
        serverAnswers: [
          of(LATE_ORDERS_PER_BRANCH),
          throwError(() => new HttpErrorResponse({ status: 0 })),
        ],
      });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      await askQuestion(user, FOLLOW_UP_QUESTION);
      await screen.findByRole('alert');

      expect(screen.getByRole('region', { name: QUESTION })).toBeInTheDocument();
      expect(screen.queryByRole('region', { name: FOLLOW_UP_QUESTION })).not.toBeInTheDocument();
    });

    it('should remove the answer cards after the user removes the order file', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

      expect(screen.queryByRole('region', { name: QUESTION })).not.toBeInTheDocument();
    });
  });

  describe('New answer', () => {
    it('should scroll to the new answer card', async () => {
      const user = userEvent.setup();
      const scrollIntoViewSpy = vi.spyOn(Element.prototype, 'scrollIntoView');
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);
      const answerCard = await screen.findByRole('region', { name: QUESTION });

      expect(scrollIntoViewSpy).toHaveBeenCalledOnce();
      expect(scrollIntoViewSpy.mock.contexts[0]).toContainElement(answerCard);
    });

    it('should not scroll when the user removes the order file', async () => {
      const user = userEvent.setup();
      const scrollIntoViewSpy = vi.spyOn(Element.prototype, 'scrollIntoView');
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

      expect(scrollIntoViewSpy).toHaveBeenCalledOnce();
    });

    it('should tell a screen reader that a new answer is available', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      expect(screen.getByRole('status')).toHaveTextContent(`Nieuw antwoord op: ${QUESTION}`);
    });

    it('should announce nothing before the first answer', async () => {
      await renderBoard();

      expect(screen.getByRole('status')).toHaveTextContent('');
    });
  });
});

async function renderBoard(
  options: {
    answer?: Answer;
    answers?: Answer[];
    serverAnswer?: Observable<Answer>;
    serverAnswers?: Observable<Answer>[];
  } = {},
) {
  const serverAnswers = options.serverAnswers ?? options.answers?.map((answer) => of(answer)) ?? [];
  const askSpy = vi.fn<(askRequest: AskRequest) => Observable<Answer>>(
    () =>
      serverAnswers.shift() ?? options.serverAnswer ?? of(options.answer ?? LATE_ORDERS_PER_BRANCH),
  );

  await render(OrderAnalysisBoard, {
    providers: [{ provide: OrderAnalysisApi, useValue: { ask: askSpy } }],
  });

  return { askSpy };
}

async function askQuestion(user: ReturnType<typeof userEvent.setup>, question: string) {
  const questionField = screen.getByRole('textbox', {
    name: /^(Stel een vraag over je orders|Stel een vervolgvraag)$/,
  });
  await user.clear(questionField);
  await user.type(questionField, question);
  await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
}

function getOrderFileInput(): HTMLInputElement {
  return screen.getByTestId('order-file-input');
}

function createFile(fileName: string): File {
  return new File(['vestiging,vervoerder\n'], fileName, { type: 'text/csv' });
}
