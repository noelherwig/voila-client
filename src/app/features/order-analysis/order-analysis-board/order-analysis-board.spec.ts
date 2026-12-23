import { HttpErrorResponse } from '@angular/common/http';
import { type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TABLET_WIDTH_QUERY } from '@shared/browser-tokens';
import { HlmSheet } from '@spartan-ng/helm/sheet';
import { FakeMediaQuery } from '@testing/fake-media-query';
import { render, screen, waitFor, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import {
  type Answer,
  type AnsweredQuestion,
  type AskRequest,
  type UnsupportedQuestion,
} from '@open-api/voila-server';
import { NEVER, type Observable, of, Subject, throwError } from 'rxjs';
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

const PROFIT_QUESTION = 'Wat is de winst per vestiging?';

const EXAMPLE_QUESTIONS_LABEL = { name: 'Dit kun je wel vragen:' };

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

    it('should show the missing data in place of a chart', async () => {
      const user = userEvent.setup();
      await renderBoard({ answer: MISSING_REVENUE });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Stel een vraag over je orders'), REVENUE_QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const unsupportedQuestion = await screen.findByRole('region', { name: REVENUE_QUESTION });

      expect(
        within(unsupportedQuestion).getByText('Er ontbreekt: omzet per order.'),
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
    });

    it('should show no chart before the user asks a question', async () => {
      await renderBoard();

      expect(screen.queryByRole('figure')).not.toBeInTheDocument();
    });
  });

  describe('Waiting question', () => {
    it('should show the waiting question as the last step of the conversation', async () => {
      const user = userEvent.setup();
      await renderBoard({ serverAnswers: [of(LATE_ORDERS_PER_BRANCH), NEVER] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      await askQuestion(user, FOLLOW_UP_QUESTION);
      const lastStep = getConversationSteps().at(-1);

      expect(lastStep).toHaveTextContent(FOLLOW_UP_QUESTION);
      expect(lastStep).toHaveTextContent('De AI-assistent kiest de berekening…');
    });

    it('should give the waiting question and the question field the next numbers', async () => {
      const user = userEvent.setup();
      await renderBoard({ serverAnswer: NEVER });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);

      expect(getConversationSteps().at(-1)).toHaveTextContent(/^1/);
      expect(screen.getByText('2')).toBeInTheDocument();
    });

    it('should replace the waiting question with its answer card', async () => {
      const user = userEvent.setup();
      const pendingAnswer = new Subject<Answer>();
      await renderBoard({ serverAnswer: pendingAnswer });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);

      pendingAnswer.next(LATE_ORDERS_PER_BRANCH);
      await screen.findByRole('region', { name: QUESTION });

      expect(screen.queryByText('De AI-assistent kiest de berekening…')).not.toBeInTheDocument();
      expect(screen.getAllByRole('heading', { name: QUESTION })).toHaveLength(1);
    });

    it('should remove the waiting question after a question error', async () => {
      const user = userEvent.setup();
      const pendingAnswer = new Subject<Answer>();
      await renderBoard({ serverAnswer: pendingAnswer });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);

      pendingAnswer.error(new HttpErrorResponse({ status: 0 }));
      await screen.findByRole('alert');

      expect(screen.queryByRole('heading', { name: QUESTION })).not.toBeInTheDocument();
    });

    it('should tell a screen reader that the question waits', async () => {
      const user = userEvent.setup();
      await renderBoard({ serverAnswer: NEVER });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);

      expect(screen.getByRole('status')).toHaveTextContent(`Wacht op antwoord op: ${QUESTION}`);
    });

    it('should not announce an earlier answer again after a question error', async () => {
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

      expect(screen.getByRole('status')).toHaveTextContent('');
      expect(screen.getByRole('status')).not.toHaveTextContent(QUESTION);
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
    it('should show the empty state before the user selects an order file', async () => {
      await renderBoard();

      expect(screen.getByRole('group', { name: 'Nog geen CSV-bestand' })).toBeInTheDocument();
    });

    it('should show the order file as the first step of the conversation', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      const conversationList = screen.getByRole('list', { name: 'Gesprek' });

      expect(within(conversationList).getAllByRole('listitem')[0]).toContainElement(
        screen.getByRole('group', { name: 'Gekozen CSV-bestand' }),
      );
    });

    it('should show the order counts of the selected order file', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.upload(
        getOrderFileInput(),
        new File(
          ['order_id,werkelijke_leverdatum\nORD-1001,2026-09-01\nORD-1002,\n'],
          'orders.csv',
          { type: 'text/csv' },
        ),
      );

      expect(await screen.findByText('2 orders · 1 geleverd · 1 open')).toBeInTheDocument();
    });

    it('should hide the empty state while an order file is selected', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      expect(screen.queryByRole('group', { name: 'Nog geen CSV-bestand' })).not.toBeInTheDocument();
    });

    it('should show a message for a file that is not a CSV file', async () => {
      // The user can choose "All files" in the file dialog. The browser then ignores "accept".
      const user = userEvent.setup({ applyAccept: false });
      await renderBoard();

      await user.upload(getOrderFileInput(), createFile('orders.xlsx'));

      expect(screen.getByRole('alert')).toHaveTextContent('Kies een CSV-bestand.');
    });
  });

  describe('Removal without questions', () => {
    it('should show the empty state again after a removal', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));

      expect(screen.queryByRole('group', { name: 'Gekozen CSV-bestand' })).not.toBeInTheDocument();
      expect(screen.getByRole('group', { name: 'Nog geen CSV-bestand' })).toBeInTheDocument();
    });

    it('should move the focus to the button "CSV-bestand kiezen" after a removal', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));

      expect(screen.getByRole('button', { name: 'CSV-bestand kiezen' })).toHaveFocus();
    });
  });

  describe('Removal with questions', () => {
    it('should ask first after an answered question', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));

      expect(
        await screen.findByRole('alertdialog', { name: 'CSV-bestand sluiten?' }),
      ).toBeInTheDocument();
    });

    it('should ask first after an unsupported question', async () => {
      const user = userEvent.setup();
      await renderBoard({ answer: MISSING_REVENUE });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, REVENUE_QUESTION);
      await screen.findByRole('region', { name: REVENUE_QUESTION });

      await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));

      expect(
        await screen.findByRole('alertdialog', { name: 'CSV-bestand sluiten?' }),
      ).toBeInTheDocument();
    });

    it('should remove the answer cards after the confirmation', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      await removeOrderFileWithQuestions(user);

      expect(screen.queryByRole('region', { name: QUESTION })).not.toBeInTheDocument();
      expect(screen.getByRole('group', { name: 'Nog geen CSV-bestand' })).toBeInTheDocument();
    });

    it('should move the focus to the button "CSV-bestand kiezen" after the confirmation', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      await removeOrderFileWithQuestions(user);

      expect(screen.getByRole('button', { name: 'CSV-bestand kiezen' })).toHaveFocus();
    });
  });

  describe('Orders', () => {
    it('should not show the table of orders on the page', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await screen.findByText('Geen orders in dit bestand');

      expect(screen.queryByRole('table', { name: 'Orders' })).not.toBeInTheDocument();
    });

    it('should show the orders of the selected order file in the panel', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(
        getOrderFileInput(),
        new File(['vestiging,vervoerder\nUtrecht,BoxKoerier\n'], 'orders.csv', {
          type: 'text/csv',
        }),
      );
      await screen.findByText('1 order · 0 geleverd · 1 open');

      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));
      const ordersPanel = await screen.findByRole('dialog', { name: 'Orders' });

      expect(within(ordersPanel).getByRole('cell', { name: 'BoxKoerier' })).toBeInTheDocument();
    });
  });

  describe('Panel side', () => {
    it('should open the panel from the right on a tablet or a desktop', async () => {
      const user = userEvent.setup();
      const { fixture } = await renderBoard({ isTabletWidth: true });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));
      await screen.findByRole('dialog', { name: 'Orders' });

      expect(getOrdersSheet(fixture).sideState()).toBe('right');
    });

    it('should open the panel from the bottom on a phone', async () => {
      const user = userEvent.setup();
      const { fixture } = await renderBoard({ isTabletWidth: false });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));
      await screen.findByRole('dialog', { name: 'Orders' });

      expect(getOrdersSheet(fixture).sideState()).toBe('bottom');
    });

    it('should follow a change of the window width', async () => {
      const user = userEvent.setup();
      const { fixture, fakeTabletWidthQuery } = await renderBoard({ isTabletWidth: true });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      fakeTabletWidthQuery.change(false);
      await user.click(screen.getByRole('button', { name: 'Orders bekijken' }));
      await screen.findByRole('dialog', { name: 'Orders' });

      expect(getOrdersSheet(fixture).sideState()).toBe('bottom');
    });

    it('should stop listening to the window width after the board closes', async () => {
      const { fixture, fakeTabletWidthQuery } = await renderBoard();

      fixture.destroy();

      expect(fakeTabletWidthQuery.listenerCount).toBe(0);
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

      expect(
        within(unsupportedQuestion).getByText('Dit bestand kan deze vraag niet beantwoorden.'),
      ).toBeInTheDocument();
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

    it('should show an empty question field after the answer', async () => {
      const user = userEvent.setup();
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });

      expect(screen.getByLabelText('Stel een vervolgvraag')).toHaveValue('');
    });

    it('should put the question back in the field after a question error', async () => {
      const user = userEvent.setup();
      await renderBoard({
        serverAnswer: throwError(() => new HttpErrorResponse({ status: 0 })),
      });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);
      await screen.findByRole('alert');

      expect(screen.getByLabelText('Stel een vraag over je orders')).toHaveValue(QUESTION);
      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeEnabled();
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
  });

  describe('Example questions after an unsupported question', () => {
    it('should ask the example question that the user chooses', async () => {
      const user = userEvent.setup();
      const { askSpy } = await renderBoard({ answers: [MISSING_REVENUE, LATE_ORDERS_PER_BRANCH] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, REVENUE_QUESTION);
      await screen.findByRole('region', { name: REVENUE_QUESTION });

      await user.click(screen.getByRole('button', { name: QUESTION }));
      const answerCard = await screen.findByRole('region', { name: QUESTION });

      expect(within(answerCard).getByRole('figure')).toBeInTheDocument();
      expect(askSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ question: QUESTION, earlierQuestions: [REVENUE_QUESTION] }),
      );
    });

    it('should show the example questions only on the newest card', async () => {
      const user = userEvent.setup();
      await renderBoard({ answers: [MISSING_REVENUE, MISSING_REVENUE] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, REVENUE_QUESTION);
      const olderCard = await screen.findByRole('region', { name: REVENUE_QUESTION });

      await askQuestion(user, PROFIT_QUESTION);
      const newestCard = await screen.findByRole('region', { name: PROFIT_QUESTION });

      expect(within(newestCard).getByRole('list', EXAMPLE_QUESTIONS_LABEL)).toBeInTheDocument();
      expect(
        within(olderCard).queryByRole('list', EXAMPLE_QUESTIONS_LABEL),
      ).not.toBeInTheDocument();
    });

    it('should disable the example questions while a question waits', async () => {
      const user = userEvent.setup();
      await renderBoard({ serverAnswers: [of(MISSING_REVENUE), NEVER] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, REVENUE_QUESTION);
      await screen.findByRole('region', { name: REVENUE_QUESTION });

      await user.click(screen.getByRole('button', { name: QUESTION }));

      expect(screen.getByRole('button', { name: QUESTION })).toBeDisabled();
    });

    it('should enable the example questions again after a question error', async () => {
      const user = userEvent.setup();
      await renderBoard({
        serverAnswers: [
          of(MISSING_REVENUE),
          throwError(() => new HttpErrorResponse({ status: 0 })),
        ],
      });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, REVENUE_QUESTION);
      await screen.findByRole('region', { name: REVENUE_QUESTION });

      await user.click(screen.getByRole('button', { name: QUESTION }));
      await screen.findByRole('alert');

      expect(screen.getByRole('button', { name: QUESTION })).toBeEnabled();
    });
  });

  describe('Help question', () => {
    it('should ask the example question that the user chooses on the help card', async () => {
      const user = userEvent.setup();
      await renderBoard({ answers: [{ status: 'help' }, LATE_ORDERS_PER_BRANCH] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, 'Wat kan ik vragen?');
      const helpCard = await screen.findByRole('region', { name: 'Wat kan ik vragen?' });

      await user.click(within(helpCard).getByRole('button', { name: QUESTION }));
      const answerCard = await screen.findByRole('region', { name: QUESTION });

      expect(within(answerCard).getByRole('figure')).toBeInTheDocument();
      expect(within(helpCard).queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('New answer', () => {
    it('should scroll to the waiting question', async () => {
      const user = userEvent.setup();
      const scrollIntoViewSpy = vi.spyOn(Element.prototype, 'scrollIntoView');
      await renderBoard({ serverAnswer: NEVER });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));

      await askQuestion(user, QUESTION);
      const waitingQuestion = screen.getByRole('heading', { name: QUESTION });

      expect(scrollIntoViewSpy).toHaveBeenCalledOnce();
      expect(scrollIntoViewSpy.mock.contexts[0]).toContainElement(waitingQuestion);
    });

    it('should scroll to a waiting follow-up question', async () => {
      const user = userEvent.setup();
      const scrollIntoViewSpy = vi.spyOn(Element.prototype, 'scrollIntoView');
      await renderBoard({ serverAnswers: [of(LATE_ORDERS_PER_BRANCH), NEVER] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });
      scrollIntoViewSpy.mockClear();

      await askQuestion(user, FOLLOW_UP_QUESTION);
      const waitingQuestion = screen.getByRole('heading', { name: FOLLOW_UP_QUESTION });

      expect(scrollIntoViewSpy).toHaveBeenCalledOnce();
      expect(scrollIntoViewSpy.mock.contexts[0]).toContainElement(waitingQuestion);
    });

    it('should scroll to the answer card that replaces the waiting question', async () => {
      const user = userEvent.setup();
      const scrollIntoViewSpy = vi.spyOn(Element.prototype, 'scrollIntoView');
      const pendingAnswer = new Subject<Answer>();
      await renderBoard({ serverAnswer: pendingAnswer });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);

      pendingAnswer.next(LATE_ORDERS_PER_BRANCH);
      const answerCard = await screen.findByRole('region', { name: QUESTION });

      expect(scrollIntoViewSpy).toHaveBeenCalledTimes(2);
      expect(scrollIntoViewSpy.mock.contexts[1]).toContainElement(answerCard);
    });

    it('should not scroll after a question error', async () => {
      const user = userEvent.setup();
      const scrollIntoViewSpy = vi.spyOn(Element.prototype, 'scrollIntoView');
      const pendingAnswer = new Subject<Answer>();
      await renderBoard({ serverAnswers: [of(LATE_ORDERS_PER_BRANCH), pendingAnswer] });
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });
      await askQuestion(user, FOLLOW_UP_QUESTION);
      scrollIntoViewSpy.mockClear();

      pendingAnswer.error(new HttpErrorResponse({ status: 0 }));
      await screen.findByRole('alert');

      expect(scrollIntoViewSpy).not.toHaveBeenCalled();
    });

    it('should not scroll when the user removes the order file', async () => {
      const user = userEvent.setup();
      const scrollIntoViewSpy = vi.spyOn(Element.prototype, 'scrollIntoView');
      await renderBoard();
      await user.upload(getOrderFileInput(), createFile('orders.csv'));
      await askQuestion(user, QUESTION);
      await screen.findByRole('region', { name: QUESTION });
      scrollIntoViewSpy.mockClear();

      await removeOrderFileWithQuestions(user);

      expect(scrollIntoViewSpy).not.toHaveBeenCalled();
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
    isTabletWidth?: boolean;
  } = {},
) {
  const fakeTabletWidthQuery = new FakeMediaQuery(options.isTabletWidth ?? true);
  const serverAnswers = options.serverAnswers ?? options.answers?.map((answer) => of(answer)) ?? [];
  const askSpy = vi.fn<(askRequest: AskRequest) => Observable<Answer>>(
    () =>
      serverAnswers.shift() ?? options.serverAnswer ?? of(options.answer ?? LATE_ORDERS_PER_BRANCH),
  );

  const { fixture } = await render(OrderAnalysisBoard, {
    providers: [
      { provide: OrderAnalysisApi, useValue: { ask: askSpy } },
      { provide: TABLET_WIDTH_QUERY, useValue: fakeTabletWidthQuery },
    ],
  });

  return { askSpy, fixture, fakeTabletWidthQuery };
}

async function removeOrderFileWithQuestions(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'CSV-bestand sluiten' }));
  const removeDialog = await screen.findByRole('alertdialog', { name: 'CSV-bestand sluiten?' });
  await user.click(within(removeDialog).getByRole('button', { name: 'Sluiten' }));
  await waitFor(() => {
    expect(screen.getByRole('group', { name: 'Nog geen CSV-bestand' })).toBeInTheDocument();
  });
}

// The side only changes the layout, which jsdom does not have.
function getOrdersSheet(fixture: ComponentFixture<OrderAnalysisBoard>): HlmSheet {
  return fixture.debugElement.query(By.directive(HlmSheet)).injector.get(HlmSheet);
}

async function askQuestion(user: ReturnType<typeof userEvent.setup>, question: string) {
  const questionField = screen.getByRole('textbox', {
    name: /^(Stel een vraag over je orders|Stel een vervolgvraag)$/,
  });
  await user.clear(questionField);
  await user.type(questionField, question);
  await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
}

function getConversationSteps(): HTMLElement[] {
  return within(screen.getByRole('list', { name: 'Gesprek' })).getAllByRole('listitem');
}

function getOrderFileInput(): HTMLInputElement {
  return screen.getByTestId('order-file-input');
}

function createFile(fileName: string): File {
  return new File(['vestiging,vervoerder\n'], fileName, { type: 'text/csv' });
}
