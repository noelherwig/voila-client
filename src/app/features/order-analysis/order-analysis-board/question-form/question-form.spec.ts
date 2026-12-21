import { fireEvent, render, screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { QuestionForm } from './question-form';

const QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const SLOW_ANSWER_MESSAGE = 'De server start op. Dit kan een minuut duren.';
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

    it('should clear the field after the user asks the question', async () => {
      const user = userEvent.setup();
      await renderForm();
      await user.type(getQuestionField(), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(getQuestionField()).toHaveValue('');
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
      const { questionAskedSpy } = await renderForm({ isAsking: true });
      await user.type(getQuestionField(), QUESTION);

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
      await renderForm({ isAsking: true });

      expect(screen.getByRole('button', { name: EXAMPLE_QUESTIONS[0] })).toBeDisabled();
    });
  });

  describe('Waiting for an answer', () => {
    it('should enable the button "Vraag stellen" while no question waits', async () => {
      const user = userEvent.setup();
      await renderForm();

      await user.type(getQuestionField(), QUESTION);

      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeEnabled();
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('should disable the button "Vraag stellen" while a question waits', async () => {
      await renderForm({ isAsking: true });

      expect(screen.getByRole('button', { name: 'Vraag stellen' })).toBeDisabled();
    });

    it('should show that the answer loads while a question waits', async () => {
      await renderForm({ isAsking: true });

      expect(screen.getByRole('status', { name: 'Antwoord laden' })).toBeInTheDocument();
    });
  });

  describe('Slow answer', () => {
    it('should show no message about the server while the answer is not slow', async () => {
      await renderForm({ isAsking: true });

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('should show that the server starts when the answer is slow', async () => {
      await renderForm({ isAsking: true, isAnswerSlow: true });

      expect(screen.getByRole('alert')).toHaveTextContent(SLOW_ANSWER_MESSAGE);
    });
  });
});

async function renderForm(
  inputs: { hasEarlierQuestions?: boolean; isAsking?: boolean; isAnswerSlow?: boolean } = {},
) {
  const questionAskedSpy = vi.fn();

  await render(QuestionForm, {
    inputs: {
      hasEarlierQuestions: inputs.hasEarlierQuestions ?? false,
      isAsking: inputs.isAsking ?? false,
      isAnswerSlow: inputs.isAnswerSlow ?? false,
    },
    on: { questionAsked: questionAskedSpy },
  });

  return { questionAskedSpy };
}

function getExampleQuestionNames(): string[] {
  return within(screen.getByRole('list', { name: 'Probeer bijvoorbeeld:' }))
    .getAllByRole('button')
    .map((exampleQuestionButton) => exampleQuestionButton.textContent.trim());
}

function getQuestionField(): HTMLTextAreaElement {
  return screen.getByLabelText('Stel een vraag over je orders');
}
