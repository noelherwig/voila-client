import { render, screen } from '@testing-library/angular';
import { type QuestionError } from '../../conversation';
import { QuestionErrorMessage } from './question-error-message';

describe('QuestionErrorMessage', () => {
  describe('Error of the server', () => {
    it('should show the message of the server', async () => {
      await renderQuestionErrorMessage({
        status: 'serverError',
        serverMessage: 'Te veel vragen. Probeer het over een uur opnieuw.',
      });

      expect(screen.getByRole('alert')).toHaveTextContent(
        'Te veel vragen. Probeer het over een uur opnieuw.',
      );
    });
  });

  describe('Unreachable server', () => {
    it('should tell the user that the server cannot be reached', async () => {
      await renderQuestionErrorMessage({ status: 'unreachable' });

      expect(screen.getByRole('alert')).toHaveTextContent(
        'De server is niet bereikbaar. Probeer het later opnieuw.',
      );
    });
  });

  describe('Unknown error', () => {
    it('should show a general message', async () => {
      await renderQuestionErrorMessage({ status: 'unknownError' });

      expect(screen.getByRole('alert')).toHaveTextContent(
        'Er ging iets mis. Probeer het later opnieuw.',
      );
    });
  });
});

async function renderQuestionErrorMessage(questionError: QuestionError) {
  await render(QuestionErrorMessage, { inputs: { questionError } });
}
