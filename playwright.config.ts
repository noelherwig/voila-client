import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const isCI = !!process.env['CI'];
const port = 4300;
/** The app runs under a sub-path, like a GitHub Pages project site. */
const basePath = '/pages/';

/** Gherkin features and step definitions. `bddgen` converts them into Playwright specs. */
const testDir = defineBddConfig({
  features: 'e2e/features/**/*.feature',
  steps: ['e2e/fixtures.ts', 'e2e/features/**/*.steps.ts'],
  featuresRoot: 'e2e/features',
  outputDir: '.features-gen',
});

/**
 * E2E tests are Gherkin scenarios (playwright-bdd). They run against the production build.
 * `scripts/serve-pages.mjs` serves the build under a base path, like GitHub Pages.
 * Only Chromium runs on your computer. CI runs Chromium, Firefox and WebKit.
 */
export default defineConfig({
  testDir,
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
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ...(isCI
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', use: { ...devices['Desktop Safari'] } },
        ]
      : []),
  ],
  webServer: {
    command: `pnpm build --base-href ${basePath} && node scripts/serve-pages.mjs dist/app/browser ${basePath} ${port.toString()}`,
    url: `http://localhost:${port.toString()}${basePath}`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
