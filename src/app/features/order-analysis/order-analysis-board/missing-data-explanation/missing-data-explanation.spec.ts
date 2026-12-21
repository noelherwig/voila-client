import { render, screen, within } from '@testing-library/angular';
import { MissingDataExplanation } from './missing-data-explanation';

const QUESTION = 'Wat is de omzet per vestiging?';
const EXPLANATION =
  'Deze vraag is niet te beantwoorden met dit bestand. Er ontbreekt: omzet per order, kostprijs per order.';

describe('MissingDataExplanation', () => {
  describe('Missing data', () => {
    it('should show each missing data item in the list "Ontbrekende gegevens"', async () => {
      await renderMissingDataExplanation({
        missingData: ['omzet per order', 'kostprijs per order'],
      });

      expect(getMissingDataItems()).toEqual(['omzet per order', 'kostprijs per order']);
    });

    it('should hide the list when the server names no missing data', async () => {
      await renderMissingDataExplanation({ missingData: [] });

      expect(within(getUnsupportedQuestionRegion()).queryByRole('list')).not.toBeInTheDocument();
    });
  });

  describe('Question', () => {
    it('should show the question as the heading above the card', async () => {
      await renderMissingDataExplanation();

      expect(
        within(getUnsupportedQuestionRegion()).getByRole('heading', { level: 2, name: QUESTION }),
      ).toBeInTheDocument();
    });

    it('should tell that the question cannot be answered', async () => {
      await renderMissingDataExplanation();

      expect(
        within(getUnsupportedQuestionRegion()).getByText('Niet te beantwoorden'),
      ).toBeInTheDocument();
    });
  });

  describe('Explanation', () => {
    it('should show the explanation in the card', async () => {
      await renderMissingDataExplanation();

      expect(within(getUnsupportedQuestionRegion()).getByText(EXPLANATION)).toBeInTheDocument();
    });

    it('should show the explanation when the server names no missing data', async () => {
      await renderMissingDataExplanation({ missingData: [] });

      expect(within(getUnsupportedQuestionRegion()).getByText(EXPLANATION)).toBeInTheDocument();
    });
  });
});

async function renderMissingDataExplanation(inputs: { missingData?: string[] } = {}) {
  await render(MissingDataExplanation, {
    inputs: {
      question: QUESTION,
      missingData: inputs.missingData ?? ['omzet per order'],
      explanation: EXPLANATION,
    },
  });
}

function getUnsupportedQuestionRegion(): HTMLElement {
  return screen.getByRole('region', { name: QUESTION });
}

function getMissingDataItems(): string[] {
  return within(
    within(getUnsupportedQuestionRegion()).getByRole('list', { name: 'Ontbrekende gegevens' }),
  )
    .getAllByRole('listitem')
    .map((missingDataItem) => missingDataItem.textContent.trim());
}
