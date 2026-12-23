import { render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { HelpCard } from './help-card';

const HELP_QUESTION = 'Wat kan ik vragen?';
const BRANCH_QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const CARRIER_QUESTION = 'Welke vervoerder levert het vaakst te laat?';

describe('HelpCard', () => {
  it('should show the question as the heading', async () => {
    await renderCard();

    expect(
      within(getCard()).getByRole('heading', { level: 2, name: HELP_QUESTION }),
    ).toBeInTheDocument();
  });

  it('should tell which questions the user can ask', async () => {
    await renderCard();

    expect(
      within(getCard()).getByText('Je kunt vragen stellen over te late leveringen.'),
    ).toBeInTheDocument();
    expect(
      within(getCard()).getByText('Per vestiging of per vervoerder, als aantal of als percentage.'),
    ).toBeInTheDocument();
  });

  describe('Example questions', () => {
    it('should show a question about branches and a question about carriers', async () => {
      await renderCard();

      const exampleQuestionNames = within(
        screen.getByRole('list', { name: 'Probeer bijvoorbeeld:' }),
      )
        .getAllByRole('button')
        .map((exampleQuestionButton) => exampleQuestionButton.textContent.trim());

      expect(exampleQuestionNames).toEqual([BRANCH_QUESTION, CARRIER_QUESTION]);
    });

    it('should show no example questions on an older card', async () => {
      await renderCard({ hasExampleQuestions: false });

      expect(screen.queryByText('Probeer bijvoorbeeld:')).not.toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('should emit the example question that the user chooses', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderCard();

      await user.click(screen.getByRole('button', { name: CARRIER_QUESTION }));

      expect(questionAskedSpy).toHaveBeenCalledExactlyOnceWith(CARRIER_QUESTION);
    });

    it('should disable the example questions while a question waits', async () => {
      await renderCard({ isAsking: true });

      expect(screen.getByRole('button', { name: BRANCH_QUESTION })).toBeDisabled();
    });
  });
});

async function renderCard(inputs: { hasExampleQuestions?: boolean; isAsking?: boolean } = {}) {
  const questionAskedSpy = vi.fn();

  await render(HelpCard, {
    inputs: {
      question: HELP_QUESTION,
      hasExampleQuestions: inputs.hasExampleQuestions ?? true,
      isAsking: inputs.isAsking ?? false,
    },
    on: { questionAsked: questionAskedSpy },
  });

  return { questionAskedSpy };
}

function getCard(): HTMLElement {
  return screen.getByRole('region', { name: HELP_QUESTION });
}
