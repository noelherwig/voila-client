import { fireEvent, render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { QuestionForm } from './question-form';

const QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const EMPTY_QUESTION_MESSAGE = 'Vul een vraag in.';
const SLOW_ANSWER_MESSAGE = 'De server start op. Dit kan een minuut duren.';

describe('QuestionForm', () => {
  describe('Question field', () => {
    it('should mark the question field as required', async () => {
      await renderForm();

      expect(getQuestionField()).toBeRequired();
    });

    it('should ask for a question before the first answer', async () => {
      await renderForm();

      expect(screen.getByLabelText('Typ je vraag')).toBeInTheDocument();
    });

    it('should ask for a follow-up question after the first answer', async () => {
      await renderForm({ hasEarlierQuestions: true });

      expect(screen.getByLabelText('Stel een vervolgvraag')).toBeInTheDocument();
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

    it('should keep the question in the field after the user asks it', async () => {
      const user = userEvent.setup();
      await renderForm();
      await user.type(getQuestionField(), QUESTION);

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(getQuestionField()).toHaveValue(QUESTION);
    });
  });

  describe('Enter key', () => {
    it('should emit the question when the user presses Enter', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.type(getQuestionField(), QUESTION);

      await user.keyboard('{Enter}');

      expect(questionAskedSpy).toHaveBeenCalledWith(QUESTION);
      expect(getQuestionField()).toHaveValue(QUESTION);
    });

    it('should add a new line and emit nothing when the user presses Shift+Enter', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.type(getQuestionField(), 'Welke vestiging');

      await user.keyboard('{Shift>}{Enter}{/Shift}');

      expect(getQuestionField()).toHaveValue('Welke vestiging\n');
      expect(questionAskedSpy).not.toHaveBeenCalled();
    });

    it('should show a message and emit nothing when the user presses Enter in an empty field', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.click(getQuestionField());

      await user.keyboard('{Enter}');

      expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_QUESTION_MESSAGE);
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
    it('should show a message and emit nothing for an empty question', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_QUESTION_MESSAGE);
      expect(questionAskedSpy).not.toHaveBeenCalled();
    });

    it('should show a message and emit nothing for a question of only spaces', async () => {
      const user = userEvent.setup();
      const { questionAskedSpy } = await renderForm();
      await user.type(getQuestionField(), '   ');

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_QUESTION_MESSAGE);
      expect(questionAskedSpy).not.toHaveBeenCalled();
    });

    it('should move the focus to the field after an empty question', async () => {
      const user = userEvent.setup();
      await renderForm();

      await user.click(screen.getByRole('button', { name: 'Vraag stellen' }));

      expect(getQuestionField()).toHaveFocus();
    });
  });

  describe('Waiting for an answer', () => {
    it('should enable the button "Vraag stellen" while no question waits', async () => {
      await renderForm();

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

function getQuestionField(): HTMLTextAreaElement {
  return screen.getByLabelText('Typ je vraag');
}
