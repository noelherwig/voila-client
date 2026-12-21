import { render, screen } from '@testing-library/angular';
import { WaitingQuestion } from './waiting-question';

const QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const WAITING_TEXT = 'De AI-assistent kiest de berekening…';
const SLOW_ANSWER_MESSAGE = 'De server start op. Dit kan een minuut duren.';

describe('WaitingQuestion', () => {
  it('should show the question as a heading', async () => {
    await renderWaitingQuestion();

    expect(screen.getByRole('heading', { name: QUESTION })).toBeInTheDocument();
  });

  it('should show that the agent chooses the calculation', async () => {
    await renderWaitingQuestion();

    expect(screen.getByText(WAITING_TEXT)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('should show that the server starts when the answer is slow', async () => {
    await renderWaitingQuestion({ isAnswerSlow: true });

    expect(screen.getByRole('alert')).toHaveTextContent(SLOW_ANSWER_MESSAGE);
    expect(screen.queryByText(WAITING_TEXT)).not.toBeInTheDocument();
  });
});

async function renderWaitingQuestion(inputs: { isAnswerSlow?: boolean } = {}) {
  await render(WaitingQuestion, {
    inputs: { question: QUESTION, isAnswerSlow: inputs.isAnswerSlow ?? false },
  });
}
