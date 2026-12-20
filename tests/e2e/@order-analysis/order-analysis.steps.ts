import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, Given, selectOrderFile, When } from '../../fixtures';

/**
 * The fictive orders of the brief: 9 late orders in Utrecht, 6 in Eindhoven and 4 in Zwolle.
 * Zwolle has the highest late percentage: 4 of 10 delivered orders. Playwright runs from the root
 * of the repository.
 */
const DEMO_ORDER_FILE_PATH = resolve('tests/e2e/demo-orders.csv');

Given('I logged in with the access code of the server', async ({ page }) => {
  const accessCode = process.env['VOILA_ACCESS_CODE'];

  if (!accessCode) {
    throw new Error('Set VOILA_ACCESS_CODE to the access code of the server.');
  }

  await page.getByLabel('Toegangscode', { exact: true }).fill(accessCode);
  await page.getByRole('button', { name: 'Inloggen' }).click();
  await expect(page.getByRole('button', { name: 'CSV-bestand kiezen' })).toBeVisible();
});

When('I select the demo order file', async ({ page }) => {
  await selectOrderFile(page, 'demo-orders.csv', readFileSync(DEMO_ORDER_FILE_PATH, 'utf8'));
});

When(
  'I select the demo order file without the column {string}',
  async ({ page }, columnName: string) => {
    const demoOrderFileContent = readFileSync(DEMO_ORDER_FILE_PATH, 'utf8');
    await selectOrderFile(
      page,
      `demo-orders-without-${columnName}.csv`,
      removeColumn(demoOrderFileContent, columnName),
    );
  },
);

function removeColumn(orderFileContent: string, columnName: string): string {
  const lines = orderFileContent.trim().split(/\r?\n/);
  const columnIndex = lines[0]?.split(',').indexOf(columnName) ?? -1;

  if (columnIndex === -1) {
    throw new Error(`The demo order file has no column "${columnName}".`);
  }

  return lines
    .map((line) =>
      line
        .split(',')
        .filter((_cell, cellIndex) => cellIndex !== columnIndex)
        .join(','),
    )
    .join('\n');
}
