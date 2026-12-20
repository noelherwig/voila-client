import { render, screen, within } from '@testing-library/angular';
import { CalculationExplanation } from './calculation-explanation';

const EXPLANATION =
  'Ik heb per vestiging het aantal te late leveringen berekend. De vestiging Utrecht heeft de meeste te late leveringen: 9 van 60.';

describe('CalculationExplanation', () => {
  describe('Explanation', () => {
    it('should show the explanation under the heading "Uitleg"', async () => {
      await renderExplanation();

      expect(within(getExplanationRegion()).getByText(EXPLANATION)).toBeInTheDocument();
    });
  });

  describe('Delivered orders', () => {
    it('should show the delivered orders that count', async () => {
      await renderExplanation({ deliveredOrderCount: 100 });

      expect(getCountLines()).toContain('100 geleverde orders tellen mee');
    });

    it('should use the singular form for one delivered order', async () => {
      await renderExplanation({ deliveredOrderCount: 1 });

      expect(getCountLines()).toContain('1 geleverde order telt mee');
    });

    it('should use the plural form for no delivered orders', async () => {
      await renderExplanation({ deliveredOrderCount: 0 });

      expect(getCountLines()).toContain('0 geleverde orders tellen mee');
    });
  });

  describe('Open orders', () => {
    it('should show the open orders that do not count', async () => {
      await renderExplanation({ openOrderCount: 12 });

      expect(getCountLines()).toContain('12 open orders tellen niet mee');
    });

    it('should use the singular form for one open order', async () => {
      await renderExplanation({ openOrderCount: 1 });

      expect(getCountLines()).toContain('1 open order telt niet mee');
    });

    it('should hide the open orders when the order file has none', async () => {
      await renderExplanation({ deliveredOrderCount: 100, openOrderCount: 0 });

      expect(getCountLines()).toEqual(['100 geleverde orders tellen mee']);
    });
  });
});

async function renderExplanation(
  inputs: { deliveredOrderCount?: number; openOrderCount?: number } = {},
) {
  await render(CalculationExplanation, {
    inputs: {
      explanation: EXPLANATION,
      deliveredOrderCount: inputs.deliveredOrderCount ?? 100,
      openOrderCount: inputs.openOrderCount ?? 12,
    },
  });
}

function getExplanationRegion(): HTMLElement {
  return screen.getByRole('region', { name: 'Uitleg' });
}

function getCountLines(): string[] {
  return within(getExplanationRegion())
    .getAllByRole('listitem')
    .map((countLine) => countLine.textContent.trim());
}
