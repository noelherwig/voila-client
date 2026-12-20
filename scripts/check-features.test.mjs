import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findFeatureProblems } from './check-features.mjs';

const AXE_STEP = 'Then the page has no accessibility violations';

describe('findFeatureProblems', () => {
  describe('Files', () => {
    it('should accept a feature file and a step file that have the name of their folder', () => {
      const files = [
        toFeature('@theme/theme.feature', toScenario(['Given I open the home page', AXE_STEP])),
        { path: '@theme/theme.steps.ts' },
        { path: 'shared.steps.ts' },
      ];

      const problems = findFeatureProblems(files);

      assert.deepEqual(problems, []);
    });

    it('should report a feature file with a different name than its folder', () => {
      const files = [
        toFeature('@theme/dark-mode.feature', toScenario(['Given I open the home page', AXE_STEP])),
      ];

      const problems = findFeatureProblems(files);

      assert.deepEqual(problems, [
        '@theme/dark-mode.feature: name the files in @theme "theme.feature" and "theme.steps.ts".',
      ]);
    });

    it('should report a step file with a different name than its folder', () => {
      const files = [{ path: '@theme/dark-mode.steps.ts' }];

      const problems = findFeatureProblems(files);

      assert.deepEqual(problems, [
        '@theme/dark-mode.steps.ts: name the files in @theme "theme.feature" and "theme.steps.ts".',
      ]);
    });

    it('should report a file in a subfolder of an area folder', () => {
      const files = [{ path: '@theme/steps/theme.steps.ts' }];

      const problems = findFeatureProblems(files);

      assert.deepEqual(problems, [
        '@theme/steps/theme.steps.ts: name the files in @theme "theme.feature" and "theme.steps.ts".',
      ]);
    });

    it('should report a feature file outside an area folder', () => {
      const files = [
        toFeature('theme.feature', toScenario(['Given I open the home page', AXE_STEP])),
      ];

      const problems = findFeatureProblems(files);

      assert.deepEqual(problems, ['theme.feature: put the file in an @<area> folder.']);
    });

    it('should report a step file outside an area folder that is not shared.steps.ts', () => {
      const files = [{ path: 'theme.steps.ts' }];

      const problems = findFeatureProblems(files);

      assert.deepEqual(problems, ['theme.steps.ts: put the file in an @<area> folder.']);
    });
  });

  describe('Scenario Outline', () => {
    it('should report a Scenario Outline and its Examples', () => {
      const content = [
        'Feature: Theme',
        '',
        '  Scenario Outline: The visitor chooses a theme',
        '    Given I open the home page',
        '    When I choose the "<theme>" theme',
        `    ${AXE_STEP}`,
        '',
        '    Examples:',
        '      | theme |',
        '      | Dark  |',
      ].join('\n');

      const problems = findFeatureProblems([toFeature('@theme/theme.feature', content)]);

      assert.deepEqual(problems, [
        '@theme/theme.feature:3: write one case in each scenario. Do not use "Scenario Outline".',
        '@theme/theme.feature:8: write one case in each scenario. Do not use "Examples".',
      ]);
    });

    it('should report a Scenario Template', () => {
      const content = ['Feature: Theme', '', '  Scenario Template: The visitor chooses'].join('\n');

      const problems = findFeatureProblems([toFeature('@theme/theme.feature', content)]);

      assert.deepEqual(problems, [
        '@theme/theme.feature:3: write one case in each scenario. Do not use "Scenario Template".',
      ]);
    });
  });

  describe('First step', () => {
    it('should report a scenario that starts with a When step', () => {
      const content = toScenario(['When I open the home page', AXE_STEP]);

      const problems = findFeatureProblems([toFeature('@home/home.feature', content)]);

      assert.deepEqual(problems, [
        '@home/home.feature:3: start the scenario with a Given step that sets the start state.',
      ]);
    });

    it('should accept a Given step that comes after tags and comments', () => {
      const content = [
        'Feature: Home page',
        '',
        '  # The first page.',
        '  @smoke',
        '  Scenario: The home page opens',
        '    Given I open the home page',
        `    ${AXE_STEP}`,
      ].join('\n');

      const problems = findFeatureProblems([toFeature('@home/home.feature', content)]);

      assert.deepEqual(problems, []);
    });
  });

  describe('Last step', () => {
    it('should report a scenario that does not end with the axe step', () => {
      const content = toScenario([
        'Given I open the home page',
        AXE_STEP,
        'And the main heading is "Home"',
      ]);

      const problems = findFeatureProblems([toFeature('@home/home.feature', content)]);

      assert.deepEqual(problems, [`@home/home.feature:3: end the scenario with "${AXE_STEP}".`]);
    });

    it('should accept the axe step with the keyword And after a Then step', () => {
      const content = toScenario([
        'Given I open the home page',
        'Then the main heading is "Home"',
        'And the page has no accessibility violations',
      ]);

      const problems = findFeatureProblems([toFeature('@home/home.feature', content)]);

      assert.deepEqual(problems, []);
    });

    it('should report the axe step with the keyword And after a Given step', () => {
      const content = toScenario([
        'Given I open the home page',
        'And the page has no accessibility violations',
      ]);

      const problems = findFeatureProblems([toFeature('@home/home.feature', content)]);

      assert.deepEqual(problems, [`@home/home.feature:3: end the scenario with "${AXE_STEP}".`]);
    });

    it('should report a scenario without steps', () => {
      const content = toScenario([]);

      const problems = findFeatureProblems([toFeature('@home/home.feature', content)]);

      assert.deepEqual(problems, ['@home/home.feature:3: the scenario has no steps.']);
    });

    it('should check each scenario of a feature file', () => {
      const content = [
        'Feature: Home page',
        '',
        '  Scenario: The home page opens',
        '    Given I open the home page',
        `    ${AXE_STEP}`,
        '',
        '  Scenario: The heading shows the app name',
        '    Given I open the home page',
        '    Then the main heading is "Home"',
      ].join('\n');

      const problems = findFeatureProblems([toFeature('@home/home.feature', content)]);

      assert.deepEqual(problems, [`@home/home.feature:7: end the scenario with "${AXE_STEP}".`]);
    });

    it('should ignore keywords in a doc string', () => {
      const content = toScenario([
        'Given I open the home page',
        'Then the page shows:',
        '  """',
        '  When the user waits',
        '  """',
        AXE_STEP,
      ]);

      const problems = findFeatureProblems([toFeature('@home/home.feature', content)]);

      assert.deepEqual(problems, []);
    });
  });
});

function toFeature(path, content) {
  return { path, content };
}

function toScenario(steps) {
  return [
    'Feature: Sample',
    '',
    '  Scenario: The sample scenario',
    ...steps.map((step) => `    ${step}`),
  ].join('\n');
}
