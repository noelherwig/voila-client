import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { toUnusedStepCount } from './check-unused-steps.mjs';

describe('toUnusedStepCount', () => {
  it('should read a count of zero', () => {
    const output = [
      'Using config: playwright.config.ts',
      'Unused steps (0):',
      '┌────────────────┬──────────┐',
    ].join('\n');

    const unusedStepCount = toUnusedStepCount(output);

    assert.equal(unusedStepCount, 0);
  });

  it('should read a count above zero', () => {
    const output = [
      'Using config: playwright.config.ts',
      'Unused steps (2):',
      '│ Then a step nobody uses │ tests/integration/shared.steps.ts:35 │',
    ].join('\n');

    const unusedStepCount = toUnusedStepCount(output);

    assert.equal(unusedStepCount, 2);
  });

  it('should give undefined when the output has no count', () => {
    const output = 'Using config: playwright.config.ts\nError: no steps found';

    const unusedStepCount = toUnusedStepCount(output);

    assert.equal(unusedStepCount, undefined);
  });
});
