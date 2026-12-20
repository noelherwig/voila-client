import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { QuestionForm } from './question-form';

const QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const EMPTY_QUESTION_MESSAGE = 'Vul een vraag in.';
const MISSING_ORDER_FILE_MESSAGE = 'Kies eerst een CSV-bestand.';

describe('QuestionForm', () => {
  describe('Question field', () => {
    it('should mark the question field as required', async () => {
      await renderForm();

      expect(getQuestionField()).toBeRequired();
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

  describe('Missing order file', () => {
    it('should ask for an order file when the order file is missing', async () => {
      await renderForm({ isOrderFileMissing: true });

      expect(screen.getByRole('alert')).toHaveTextContent(MISSING_ORDER_FILE_MESSAGE);
    });
  });
});

async function renderForm(inputs: { isOrderFileMissing?: boolean } = {}) {
  const questionAskedSpy = vi.fn();

  await render(QuestionForm, {
    inputs: { isOrderFileMissing: inputs.isOrderFileMissing ?? false },
    on: { questionAsked: questionAskedSpy },
  });

  return { questionAskedSpy };
}

function getQuestionField(): HTMLTextAreaElement {
  return screen.getByLabelText('Typ je vraag');
}
