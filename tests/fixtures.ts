import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { createBdd, test as base } from 'playwright-bdd';

interface Fixtures {
  /** Runs an axe scan on the current page and fails on serious or critical violations. */
  expectAccessible: (page?: Page) => Promise<void>;
}

export const test = base.extend<Fixtures>({
  expectAccessible: async ({ page }, use) => {
    await use(async (target = page) => {
      const axeResults = await new AxeBuilder({ page: target })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const blockingViolations = axeResults.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );
      expect(
        blockingViolations.map(({ id, help, nodes }) => ({
          id,
          help,
          targets: nodes.map((node) => node.target),
        })),
      ).toEqual([]);
    });
  },
});

/**
 * Converts an app route to a URL relative to the base URL. The app runs under a base path, so
 * "/does-not-exist" becomes "./does-not-exist".
 *
 * @param appRoute The route in the app, for example "/" or "/does-not-exist".
 * @returns The URL for `page.goto()` and `toHaveURL()`.
 */
export function toAppUrl(appRoute: string): string {
  return `.${appRoute}`;
}

/** Step functions that use the fixtures above. Import them in each `*.steps.ts` file. */
export const { Given, When, Then } = createBdd(test);

export { expect, type Page };
