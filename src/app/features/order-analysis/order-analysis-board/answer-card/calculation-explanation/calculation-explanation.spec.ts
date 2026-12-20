import { render, screen, within } from '@testing-library/angular';
import { CalculationExplanation } from './calculation-explanation';

const EXPLANATION =
  'Ik heb per vestiging het aantal te late leveringen berekend. De vestiging Utrecht heeft de meeste te late leveringen: 9 van 60.';

describe('CalculationExplanation', () => {
  describe('Explanation', () => {
    it('should show the explanation under the heading "Uitleg"', async () => {
      await render(CalculationExplanation, { inputs: { explanation: EXPLANATION } });

      const explanation = screen.getByRole('region', { name: 'Uitleg' });

      expect(within(explanation).getByText(EXPLANATION)).toBeInTheDocument();
    });
  });
});
