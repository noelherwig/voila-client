import { render, screen, within } from '@testing-library/angular';
import { EarlierQuestionList } from './earlier-question-list';

const QUESTION = 'Welke vestiging heeft de meeste orders te laat geleverd?';
const FOLLOW_UP_QUESTION =
  'En bij welke vestiging is het percentage te late leveringen het hoogst?';

describe('EarlierQuestionList', () => {
  describe('Earlier questions', () => {
    it('should show the questions under the heading "Eerdere vragen"', async () => {
      await render(EarlierQuestionList, { inputs: { earlierQuestions: [QUESTION] } });

      expect(screen.getByRole('heading', { name: 'Eerdere vragen' })).toBeInTheDocument();
      expect(within(getEarlierQuestionRegion()).getByRole('listitem')).toHaveTextContent(QUESTION);
    });

    it('should show the questions oldest first', async () => {
      await render(EarlierQuestionList, {
        inputs: { earlierQuestions: [QUESTION, FOLLOW_UP_QUESTION] },
      });

      expect(getQuestionLines()).toEqual([QUESTION, FOLLOW_UP_QUESTION]);
    });
  });
});

function getEarlierQuestionRegion(): HTMLElement {
  return screen.getByRole('region', { name: 'Eerdere vragen' });
}

function getQuestionLines(): string[] {
  return within(getEarlierQuestionRegion())
    .getAllByRole('listitem')
    .map((questionLine) => questionLine.textContent.trim());
}
