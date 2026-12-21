import { fireEvent, render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { type FailedQuestion } from '../../conversation';
import { QuestionForm } from './question-form';

const QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const FOLLOW_UP_QUESTION = 'En bij welke vervoerder?';
const EXAMPLE_QUESTIONS = [
  'Welke vestiging heeft de meeste orders te laat geleverd?',
  'Bij welke vestiging is het percentage te late leveringen het hoogst?',
];

describe('QuestionForm', () => {
  describe('Question field', () => {
    it('should ask for a question before the first answer', async () => {
      await renderForm();

      expect(screen.getByLabelText('Stel een vraag over je orders')).toHaveAttribute(
        'placeholder',
        'Stel een vraag over je orders',
      );
    });

    it('should ask for a follow-up question after the first answer', async () => {
      await renderForm({ hasEarlierQuestions: true });

      expect(screen.getByLabelText('Stel een vervolgvraag')).toHaveAttribute(
        'placeholder',
        'Stel een vervolgvraag',
      );
    });

    it('should show no message before the user asks', async () => {
      await renderForm();

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('Asked question', () => {
    it('should emit the question that the user asks', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.type(getQuestionField(), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(questionAskedSpy).toHaveBeenCalledWith(QUESTION);
    });

    it('should remove the spaces around the question', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.type(getQuestionField(), `  ${QUESTION}  `);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(questionAskedSpy).toHaveBeenCalledWith(QUESTION);
    });

    it('should clear the field when the user asks the question', async () => {
      const user = userEvent.setup();
      await renderForm();
      await user.type(getQuestionField(), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(getQuestionField()).toHaveValue('');
    });
  });

  describe('Asked example question', () => {
    it('should keep a typed question while an example question waits', async () => {
      const user = userEvent.setup();
      const { rerender } = await renderForm();
      await user.type(getQuestionField(), FOLLOW_UP_QUESTION);

      await rerender({ inputs: { waitingQuestion: QUESTION }, partialUpdate: true });

      expect(getQuestionField()).toHaveValue(FOLLOW_UP_QUESTION);
    });

    it('should clear the field when the user asks the same question with an example', async () => {
      const user = userEvent.setup();
      const { rerender } = await renderForm();
      await user.type(getQuestionField(), `  ${QUESTION}  `);

      await rerender({ inputs: { waitingQuestion: QUESTION }, partialUpdate: true });

      expect(getQuestionField()).toHaveValue('');
    });
  });

  describe('Failed question', () => {
    it('should put a failed question back in the field', async () => {
      const { rerender } = await renderForm({ waitingQuestion: QUESTION });

      await rerender({
        inputs: { waitingQuestion: null, failedQuestion: createFailedQuestion() },
        partialUpdate: true,
      });

      expect(getQuestionField()).toHaveValue(QUESTION);
      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeEnabled();
    });

    it('should put the same question back in the field after a second error', async () => {
      const user = userEvent.setup();
      const { rerender } = await renderForm({ failedQuestion: createFailedQuestion() });
      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      await rerender({
        inputs: { failedQuestion: createFailedQuestion() },
        partialUpdate: true,
      });

      expect(getQuestionField()).toHaveValue(QUESTION);
    });

    it('should keep a typed question after an example question fails', async () => {
      const user = userEvent.setup();
      const { rerender } = await renderForm();
      await user.type(getQuestionField(), FOLLOW_UP_QUESTION);

      await rerender({ inputs: { failedQuestion: createFailedQuestion() }, partialUpdate: true });

      expect(getQuestionField()).toHaveValue(FOLLOW_UP_QUESTION);
    });
  });

  describe('Enter key', () => {
    it('should emit the question when the user presses Enter', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.type(getQuestionField(), QUESTION);

      await user.keyboard('{Enter}');

      expect(questionAskedSpy).toHaveBeenCalledWith(QUESTION);
      expect(getQuestionField()).toHaveValue('');
    });

    it('should add a new line and emit nothing when the user presses Shift+Enter', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.type(getQuestionField(), 'Welke vestiging');

      await user.keyboard('{Shift>}{Enter}{/Shift}');

      expect(getQuestionField()).toHaveValue('Welke vestiging\n');
      expect(questionAskedSpy).not.toHaveBeenCalled();
    });

    it('should emit nothing when the user presses Enter in an empty field', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.click(getQuestionField());

      await user.keyboard('{Enter}');

      expect(questionAskedSpy).not.toHaveBeenCalled();
    });

    it('should emit nothing when the user presses Enter while a question waits', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy, rerender } = await renderForm();
      await user.type(getQuestionField(), QUESTION);
      await rerender({ inputs: { waitingQuestion: EXAMPLE_QUESTIONS[1] }, partialUpdate: true });

      await user.keyboard('{Enter}');

      expect(questionAskedSpy).not.toHaveBeenCalled();
    });

    it('should emit nothing when the user presses Enter to end a composed word', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.type(getQuestionField(), QUESTION);

      fireEvent.keyDown(getQuestionField(), { key: 'Enter', isComposing: true });

      expect(questionAskedSpy).not.toHaveBeenCalled();
    });
  });

  describe('Empty question', () => {
    it('should disable the button "Vraag stellen" while the field is empty', async () => {
      await renderForm();

      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeDisabled();
    });

    it('should disable the button "Vraag stellen" for a question of only spaces', async () => {
      const user = userEvent.setup();
      await renderForm();

      await user.type(getQuestionField(), '   ');

      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeDisabled();
    });

    it('should show no message for an empty question', async () => {
      const user = userEvent.setup();
      await renderForm();
      await user.click(getQuestionField());

      await user.keyboard('{Enter}');

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('Example questions', () => {
    it('should show the example questions before the first answer', async () => {
      await renderForm();

      expect(getExampleQuestionNames()).toEqual(EXAMPLE_QUESTIONS);
    });

    it('should show the example questions under the question field', async () => {
      await renderForm();

      expect(
        getQuestionField().compareDocumentPosition(
          screen.getByRole('list', { name: 'Probeer bijvoorbeeld:' }),
        ),
      ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it('should hide the example questions after the first answer', async () => {
      await renderForm({ hasEarlierQuestions: true });

      expect(screen.queryByRole('list', { name: 'Probeer bijvoorbeeld:' })).not.toBeInTheDocument();
    });

    it('should emit the example question about the late count', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();

      await user.click(screen.getByRole('button', { name: EXAMPLE_QUESTIONS[0] }));

      expect(questionAskedSpy).toHaveBeenCalledWith(EXAMPLE_QUESTIONS[0]);
    });

    it('should emit the example question about the late percentage', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();

      await user.click(screen.getByRole('button', { name: EXAMPLE_QUESTIONS[1] }));

      expect(questionAskedSpy).toHaveBeenCalledWith(EXAMPLE_QUESTIONS[1]);
    });

    it('should disable the example questions while a question waits', async () => {
      await renderForm({ waitingQuestion: QUESTION });

      expect(screen.getByRole('button', { name: EXAMPLE_QUESTIONS[0] })).toBeDisabled();
    });
  });

  describe('Waiting for an answer', () => {
    it('should enable the button "Vraag stellen" while no question waits', async () => {
      const user = userEvent.setup();
      await renderForm();

      await user.type(getQuestionField(), QUESTION);

      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeEnabled();
    });

    it('should disable the button "Vraag stellen" while a question waits', async () => {
      const user = userEvent.setup();
      const { rerender } = await renderForm();
      await user.type(getQuestionField(), QUESTION);

      await rerender({ inputs: { waitingQuestion: EXAMPLE_QUESTIONS[1] }, partialUpdate: true });

      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeDisabled();
    });

    it('should not let the user change the question while it waits', async () => {
      const user = userEvent.setup();
      const { rerender } = await renderForm();
      await user.type(getQuestionField(), QUESTION);
      await rerender({ inputs: { waitingQuestion: EXAMPLE_QUESTIONS[1] }, partialUpdate: true });

      await user.type(getQuestionField(), ' En nu?');

      expect(getQuestionField()).toHaveValue(QUESTION);
    });

    it('should let the user change the question again when no question waits', async () => {
      const user = userEvent.setup();
      const { rerender } = await renderForm();
      await user.type(getQuestionField(), QUESTION);
      await rerender({ inputs: { waitingQuestion: EXAMPLE_QUESTIONS[1] }, partialUpdate: true });

      await rerender({ inputs: { waitingQuestion: null }, partialUpdate: true });
      await user.type(getQuestionField(), ' En nu?');

      expect(getQuestionField()).toHaveValue(`${QUESTION} En nu?`);
    });
  });
});

async function renderForm(
  inputs: {
    hasEarlierQuestions?: boolean;
    waitingQuestion?: string;
    failedQuestion?: FailedQuestion;
  } = {},
) {
  const questionAskedSpy = vi.fn();

  const { rerender } = await render(QuestionForm, {
    inputs: {
      hasEarlierQuestions: inputs.hasEarlierQuestions ?? false,
      waitingQuestion: inputs.waitingQuestion ?? null,
      failedQuestion: inputs.failedQuestion ?? null,
    },
    on: { questionAsked: questionAskedSpy },
  });

  return { questionAskedSpy, rerender };
}

function createFailedQuestion(): FailedQuestion {
  return { question: QUESTION, questionError: { status: 'unreachable' } };
}

function getExampleQuestionNames(): string[] {
  return within(screen.getByRole('list', { name: 'Probeer bijvoorbeeld:' }))
    .getAllByRole('button')
    .map((exampleQuestionButton) => exampleQuestionButton.textContent.trim());
}

function getQuestionField(): HTMLTextAreaElement {
  return screen.getByRole('textbox');
}
