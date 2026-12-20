import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ACCESS_CODE_STORAGE_KEY, AccessCodeStore } from '@core/access-code/access-code-store';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { FakeStorage } from '@testing/fake-storage';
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
    { name: 'Utrecht', lateCount: 9, deliveredCount: 60, latePercentage: 15 },
    { name: 'Eindhoven', lateCount: 6, deliveredCount: 30, latePercentage: 20 },
  ],
  openOrderCount: 12,
  explanation: 'Utrecht heeft de meeste te late orders.',
};

const LATE_PERCENTAGE_PER_BRANCH: AnsweredQuestion = {
  status: 'answered',
  metric: 'late_percentage',
  groupBy: 'vestiging',
  groups: [
    { name: 'Zwolle', lateCount: 3, deliveredCount: 12, latePercentage: 25 },
    { name: 'Eindhoven', lateCount: 4, deliveredCount: 20, latePercentage: 20 },
  ],
  openOrderCount: 12,
  explanation: 'Zwolle heeft het hoogste percentage te late orders.',
};

const REVENUE_QUESTION = 'Wat is de omzet per vestiging?';

const MISSING_REVENUE: UnsupportedQuestion = {
  status: 'unsupported',
  missingData: ['omzet per order'],
  explanation:
    'Deze vraag kan ik niet beantwoorden met dit bestand. Er ontbreekt: omzet per order.',
};

describe('OrderAnalysisBoard', () => {
  describe('Access code', () => {
    it('should ask for the access code when no code is saved', async () => {
      await renderBoard();

      expect(screen.getByLabelText('Typ de toegangscode')).toBeInTheDocument();
      expect(screen.queryByLabelText('CSV-bestand kiezen')).not.toBeInTheDocument();
    });

    it('should show the order file part when a code is saved', async () => {
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });

      expect(screen.getByLabelText('CSV-bestand kiezen')).toBeInTheDocument();
      expect(screen.queryByLabelText('Typ de toegangscode')).not.toBeInTheDocument();
    });

    it('should show the order file part after the user saves the access code', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.type(
        screen.getByLabelText('Typ de toegangscode'),
        'obvious-fake-access-code{Enter}',
      );

      expect(screen.getByLabelText('CSV-bestand kiezen')).toBeInTheDocument();
    });

    it('should ask for the access code again when the user changes it', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });

      await user.click(screen.getByRole('button', { name: 'Toegangscode wijzigen' }));

      expect(screen.getByLabelText('Typ de toegangscode')).toBeInTheDocument();
      expect(screen.queryByLabelText('CSV-bestand kiezen')).not.toBeInTheDocument();
    });

    it('should keep the access code when the user cancels the change', async () => {
      const user = userEvent.setup();
      const { fakeStorage } = await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.click(screen.getByRole('button', { name: 'Toegangscode wijzigen' }));

      await user.click(screen.getByRole('button', { name: 'Annuleren' }));

      expect(screen.getByLabelText('CSV-bestand kiezen')).toBeInTheDocument();
      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBe('obvious-fake-access-code');
    });

    it('should replace the access code after a change', async () => {
      const user = userEvent.setup();
      const { fakeStorage } = await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.click(screen.getByRole('button', { name: 'Toegangscode wijzigen' }));

      await user.type(screen.getByLabelText('Typ de toegangscode'), 'nieuw{Enter}');

      expect(screen.getByLabelText('CSV-bestand kiezen')).toBeInTheDocument();
      expect(fakeStorage.getItem(ACCESS_CODE_STORAGE_KEY)).toBe('nieuw');
    });

    it('should move the focus to the change button after a save', async () => {
      const user = userEvent.setup();
      await renderBoard();

      await user.type(
        screen.getByLabelText('Typ de toegangscode'),
        'obvious-fake-access-code{Enter}',
      );

      expect(screen.getByRole('button', { name: 'Toegangscode wijzigen' })).toHaveFocus();
    });

    it('should move the focus to the change button after a cancel', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.click(screen.getByRole('button', { name: 'Toegangscode wijzigen' }));

      await user.click(screen.getByRole('button', { name: 'Annuleren' }));

      expect(screen.getByRole('button', { name: 'Toegangscode wijzigen' })).toHaveFocus();
    });

    it('should keep the selected order file after a change of the access code', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.click(screen.getByRole('button', { name: 'Toegangscode wijzigen' }));

      await user.type(screen.getByLabelText('Typ de toegangscode'), 'nieuw{Enter}');

      expect(screen.getByRole('group', { name: 'Gekozen CSV-bestand' })).toHaveTextContent(
        'orders.csv',
      );
    });
  });

  describe('Rejected access code', () => {
    it('should ask for the access code again with a message after a rejection', async () => {
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });

      TestBed.inject(AccessCodeStore).rejectAccessCode();
      await screen.findByLabelText('Typ de toegangscode');

      expect(screen.getByRole('alert')).toHaveTextContent('De toegangscode is onjuist.');
      expect(screen.getByLabelText('Typ de toegangscode')).toHaveFocus();
      expect(screen.queryByLabelText('CSV-bestand kiezen')).not.toBeInTheDocument();
    });
  });

  describe('Question', () => {
    it('should show the late orders of the answer in the chart', async () => {
      const user = userEvent.setup();
      const { askSpy } = await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Typ je vraag'), QUESTION);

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
        storedAccessCode: 'obvious-fake-access-code',
        answer: LATE_PERCENTAGE_PER_BRANCH,
      });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Typ je vraag'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const chart = await screen.findByRole('figure', {
        name: 'Percentage te late orders per vestiging',
      });

      expect(within(chart).getByRole('cell', { name: '3 van 12 orders' })).toBeInTheDocument();
    });

    it('should explain the calculation of the answer under the chart', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Typ je vraag'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const explanation = await screen.findByRole('region', { name: 'Uitleg' });

      expect(within(explanation).getByText(LATE_ORDERS_PER_BRANCH.explanation)).toBeInTheDocument();
      expect(within(explanation).getByText('90 geleverde orders tellen mee')).toBeInTheDocument();
      expect(within(explanation).getByText('12 open orders tellen niet mee')).toBeInTheDocument();
    });

    it('should show the missing data and the explanation in place of a chart', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code', answer: MISSING_REVENUE });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Typ je vraag'), REVENUE_QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const unsupportedQuestion = await screen.findByRole('region', {
        name: 'Niet te beantwoorden',
      });

      expect(within(unsupportedQuestion).getByText('omzet per order')).toBeInTheDocument();
      expect(
        within(unsupportedQuestion).getByText(MISSING_REVENUE.explanation),
      ).toBeInTheDocument();
      expect(screen.queryByRole('figure')).not.toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'Uitleg' })).not.toBeInTheDocument();
    });

    it('should ask for an order file when the user asks a question without one', async () => {
      const user = userEvent.setup();
      const { askSpy } = await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.type(screen.getByLabelText('Typ je vraag'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(screen.getByRole('alert')).toHaveTextContent('Kies eerst een CSV-bestand.');
      expect(askSpy).not.toHaveBeenCalled();
    });

    it('should show the message of the server after an error', async () => {
      const user = userEvent.setup();
      await renderBoard({
        storedAccessCode: 'obvious-fake-access-code',
        serverAnswer: throwError(
          () =>
            new HttpErrorResponse({
              status: 429,
              error: { error: 'Te veel vragen. Probeer het over een uur opnieuw.' },
            }),
        ),
      });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Typ je vraag'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const questionErrorMessage = await screen.findByRole('alert');

      expect(questionErrorMessage).toHaveTextContent(
        'Te veel vragen. Probeer het over een uur opnieuw.',
      );
    });

    it('should disable the button "Vraag stellen" while the question waits', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code', serverAnswer: NEVER });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Typ je vraag'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeDisabled();
      expect(screen.getByRole('status', { name: 'Antwoord laden' })).toBeInTheDocument();
    });

    it('should show no chart before the user asks a question', async () => {
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });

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
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code', serverAnswer: NEVER });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Typ je vraag'), QUESTION);
      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      await vi.advanceTimersByTimeAsync(5000);
      const slowAnswerMessage = await screen.findByRole('alert');

      expect(slowAnswerMessage).toHaveTextContent('De server start op. Dit kan een minuut duren.');
    });
  });

  describe('Order file', () => {
    it('should show the name of the selected order file', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });

      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));

      expect(screen.getByRole('group', { name: 'Gekozen CSV-bestand' })).toHaveTextContent(
        'orders.csv',
      );
    });

    it('should hide the order file after the user removes it', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));

      await user.click(screen.getByRole('button', { name: 'CSV-bestand verwijderen' }));

      expect(screen.queryByRole('group', { name: 'Gekozen CSV-bestand' })).not.toBeInTheDocument();
    });

    it('should show a message for a file that is not a CSV file', async () => {
      // The user can choose "All files" in the file dialog. The browser then ignores "accept".
      const user = userEvent.setup({ applyAccept: false });
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });

      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.xlsx'));

      expect(screen.getByRole('alert')).toHaveTextContent('Kies een CSV-bestand.');
    });
  });

  describe('Earlier questions', () => {
    it('should show no earlier questions before the user asks a question', async () => {
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });

      expect(screen.queryByRole('region', { name: 'Eerdere vragen' })).not.toBeInTheDocument();
    });

    it('should show the question in the earlier questions after its answer', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Typ je vraag'), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      const earlierQuestions = await screen.findByRole('region', { name: 'Eerdere vragen' });

      expect(within(earlierQuestions).getByRole('listitem')).toHaveTextContent(QUESTION);
    });

    it('should hide the earlier questions after the user selects a new order file', async () => {
      const user = userEvent.setup();
      await renderBoard({ storedAccessCode: 'obvious-fake-access-code' });
      await user.upload(screen.getByLabelText('CSV-bestand kiezen'), createFile('orders.csv'));
      await user.type(screen.getByLabelText('Typ je vraag'), QUESTION);
      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));
      await screen.findByRole('region', { name: 'Eerdere vragen' });

      await user.upload(
        screen.getByLabelText('CSV-bestand kiezen'),
        createFile('other-orders.csv'),
      );

      expect(screen.queryByRole('region', { name: 'Eerdere vragen' })).not.toBeInTheDocument();
    });
  });
});

async function renderBoard(
  options: { storedAccessCode?: string; answer?: Answer; serverAnswer?: Observable<Answer> } = {},
) {
  const fakeStorage = new FakeStorage(
    options.storedAccessCode ? { [ACCESS_CODE_STORAGE_KEY]: options.storedAccessCode } : {},
  );

  const askSpy = vi.fn<(askRequest: AskRequest) => Observable<Answer>>(
    () => options.serverAnswer ?? of(options.answer ?? LATE_ORDERS_PER_BRANCH),
  );

  await render(OrderAnalysisBoard, {
    providers: [
      { provide: LOCAL_STORAGE, useValue: fakeStorage },
      { provide: OrderAnalysisApi, useValue: { ask: askSpy } },
    ],
  });

  return { fakeStorage, askSpy };
}

function createFile(fileName: string): File {
  return new File(['vestiging,vervoerder\n'], fileName, { type: 'text/csv' });
}
