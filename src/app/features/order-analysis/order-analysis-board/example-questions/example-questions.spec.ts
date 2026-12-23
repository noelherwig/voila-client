import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { ExampleQuestions } from './example-questions';

const BRANCH_QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const CARRIER_QUESTION = 'Welke vervoerder levert het vaakst te laat?';

describe('ExampleQuestions', () => {
  it('should show a button for each question in the given order', async () => {
    await renderExampleQuestions();

    const exampleQuestionNames = screen
      .getAllByRole('button')
      .map((exampleQuestionButton) => exampleQuestionButton.textContent.trim());

    expect(exampleQuestionNames).toEqual([BRANCH_QUESTION, CARRIER_QUESTION]);
  });

  it('should emit the question that the user chooses', async () => {
    const user = userEvent.setup();
    const { questionAskedSpy } = await renderExampleQuestions();

    await user.click(screen.getByRole('button', { name: CARRIER_QUESTION }));

    expect(questionAskedSpy).toHaveBeenCalledExactlyOnceWith(CARRIER_QUESTION);
  });

  it('should disable each question while a question waits', async () => {
    await renderExampleQuestions({ isAsking: true });

    expect(screen.getByRole('button', { name: BRANCH_QUESTION })).toBeDisabled();
    expect(screen.getByRole('button', { name: CARRIER_QUESTION })).toBeDisabled();
  });
});

async function renderExampleQuestions(inputs: { isAsking?: boolean } = {}) {
  const questionAskedSpy = vi.fn();

  await render(ExampleQuestions, {
    inputs: {
      labelId: 'example-questions-label',
      questions: [BRANCH_QUESTION, CARRIER_QUESTION],
      variant: 'outline',
      isAsking: inputs.isAsking ?? false,
    },
    on: { questionAsked: questionAskedSpy },
  });

  return { questionAskedSpy };
}
