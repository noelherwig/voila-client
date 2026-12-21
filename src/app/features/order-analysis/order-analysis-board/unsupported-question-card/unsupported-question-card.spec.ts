import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { UnsupportedQuestionCard } from './unsupported-question-card';

const QUESTION = 'Wat is de winst per vestiging?';
const BRANCH_QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const CARRIER_QUESTION = 'Welke vervoerder levert het vaakst te laat?';

describe('UnsupportedQuestionCard', () => {
  describe('Conclusion', () => {
    it('should show the question as the heading', async () => {
      await renderCard();

      expect(
        within(getCard()).getByRole('heading', { level: 2, name: QUESTION }),
      ).toBeInTheDocument();
    });

    it('should show that the order file cannot answer the question', async () => {
      await renderCard();

      expect(
        within(getCard()).getByText('Dit bestand kan deze vraag niet beantwoorden.'),
      ).toBeInTheDocument();
    });
  });

  describe('Missing data', () => {
    it('should show one missing item', async () => {
      await renderCard({ missingData: ['omzet per order'] });

      expect(within(getCard()).getByText('Er ontbreekt: omzet per order.')).toBeInTheDocument();
    });

    it('should separate several missing items with commas', async () => {
      await renderCard({ missingData: ['omzet per order', 'kostprijs per order'] });

      expect(
        within(getCard()).getByText('Er ontbreekt: omzet per order, kostprijs per order.'),
      ).toBeInTheDocument();
    });

    it('should show no missing data when the server names none', async () => {
      await renderCard({ missingData: [] });

      expect(within(getCard()).queryByText(/^Er ontbreekt:/)).not.toBeInTheDocument();
    });
  });

  describe('Example questions', () => {
    it('should show a question about branches and a question about carriers', async () => {
      await renderCard({ hasExampleQuestions: true });

      expect(getExampleQuestionNames()).toEqual([BRANCH_QUESTION, CARRIER_QUESTION]);
    });

    it('should show no example questions on an older card', async () => {
      await renderCard({ hasExampleQuestions: false });

      expect(screen.queryByText('Dit kun je wel vragen:')).not.toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('should emit the example question about branches', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderCard();

      await user.click(screen.getByRole('button', { name: BRANCH_QUESTION }));

      expect(questionAskedSpy).toHaveBeenCalledExactlyOnceWith(BRANCH_QUESTION);
    });

    it('should emit the example question about carriers', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderCard();

      await user.click(screen.getByRole('button', { name: CARRIER_QUESTION }));

      expect(questionAskedSpy).toHaveBeenCalledExactlyOnceWith(CARRIER_QUESTION);
    });

    it('should disable the example questions while a question waits', async () => {
      await renderCard({ isAsking: true });

      expect(screen.getByRole('button', { name: BRANCH_QUESTION })).toBeDisabled();
      expect(screen.getByRole('button', { name: CARRIER_QUESTION })).toBeDisabled();
    });
  });
});

async function renderCard(
  inputs: { missingData?: string[]; hasExampleQuestions?: boolean; isAsking?: boolean } = {},
) {
  const questionAskedSpy = vi.fn();

  await render(UnsupportedQuestionCard, {
    inputs: {
      question: QUESTION,
      missingData: inputs.missingData ?? ['omzet per order'],
      hasExampleQuestions: inputs.hasExampleQuestions ?? true,
      isAsking: inputs.isAsking ?? false,
    },
    on: { questionAsked: questionAskedSpy },
  });

  return { questionAskedSpy };
}

function getCard(): HTMLElement {
  return screen.getByRole('region', { name: QUESTION });
}

function getExampleQuestionNames(): string[] {
  return within(screen.getByRole('list', { name: 'Dit kun je wel vragen:' }))
    .getAllByRole('button')
    .map((exampleQuestionButton) => exampleQuestionButton.textContent.trim());
}
