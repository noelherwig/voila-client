import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

/**
 * Config for `pnpm features:check` only. It loads the features of both layers in one config, so a
 * step counts as unused only when no scenario of the integration or e2e layer uses it.
 */
export default defineConfig({
  testDir: defineBddConfig({
    features: ['integration/**/*.feature', 'e2e/**/*.feature'],
    featuresRoot: '.',
    outputDir: '../.features-gen/steps-check',
    steps: ['fixtures.ts', '**/*.steps.ts'],
  }),
});
