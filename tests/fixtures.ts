import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page } from '@playwright/test';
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

/**
 * Selects an order file in the file chooser of the button "CSV-bestand kiezen".
 *
 * @param page The page with the button.
 * @param fileName The name of the file, for example "orders.csv".
 * @param orderFileContent The text of the file.
 */
export async function selectOrderFile(
  page: Page,
  fileName: string,
  orderFileContent: string,
): Promise<void> {
  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'CSV-bestand kiezen' }).click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles({
    name: fileName,
    mimeType: 'text/csv',
    buffer: Buffer.from(orderFileContent),
  });
}

/**
 * Reads the demo order file with the fictive orders of the brief. It has 112 orders: 100 delivered
 * and 12 open. Utrecht has 9 late orders, Eindhoven 6 and Zwolle 4. Zwolle has the highest late
 * percentage: 4 of 10 delivered orders. Playwright runs from the root of the repository.
 *
 * @returns The text of `tests/e2e/demo-orders.csv`.
 */
export function readDemoOrderFile(): string {
  return readFileSync(resolve('tests/e2e/demo-orders.csv'), 'utf8');
}

/** Step functions that use the fixtures above. Import them in each `*.steps.ts` file. */
export const { Given, When, Then } = createBdd(test);

export { expect, type Locator, type Page };
