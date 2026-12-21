import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const isCI = !!process.env['CI'];
const port = 4300;
/** The app runs under a sub-path, like a GitHub Pages project site. */
const basePath = '/pages/';
/** Both layers share the fixtures and all step definitions. */
const steps = ['tests/fixtures.ts', 'tests/**/*.steps.ts'];

/** Integration scenarios: each scenario replaces the API with fixed answers (`page.route`). */
const integrationDir = defineBddConfig({
  features: 'tests/integration/**/*.feature',
  featuresRoot: 'tests/integration',
  outputDir: '.features-gen/integration',
  steps,
});

/** E2E scenarios: the app calls the real voila-server. */
const e2eDir = defineBddConfig({
  features: 'tests/e2e/**/*.feature',
  featuresRoot: 'tests/e2e',
  outputDir: '.features-gen/e2e',
  steps,
});

/**
 * Gherkin scenarios (playwright-bdd) against the production build. `scripts/serve-pages.mjs` serves
 * the build under a base path, like GitHub Pages. The integration scenarios run in Chromium on your
 * computer and in Chromium, Firefox and WebKit in CI. The e2e scenarios run only in Chromium.
 */
export default defineConfig({
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${port.toString()}${basePath}`,
    trace: 'on-first-retry',
    // axe measures the contrast of the page. A card that still fades in can fail that check.
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'integration', testDir: integrationDir, use: { ...devices['Desktop Chrome'] } },
    ...(isCI
      ? [
          {
            name: 'integration-firefox',
            testDir: integrationDir,
            use: { ...devices['Desktop Firefox'] },
          },
          {
            name: 'integration-webkit',
            testDir: integrationDir,
            use: { ...devices['Desktop Safari'] },
          },
        ]
      : []),
    {
      name: 'e2e',
      testDir: e2eDir,
      use: { ...devices['Desktop Chrome'] },
      // The free Render plan starts the server on the first request. The agent then calls the
      // Claude API. Together this can take more than a minute.
      timeout: 120_000,
      expect: { timeout: 90_000 },
    },
  ],
  webServer: {
    command: `pnpm build --base-href ${basePath} && node scripts/serve-pages.mjs dist/app/browser ${basePath} ${port.toString()}`,
    url: `http://localhost:${port.toString()}${basePath}`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
