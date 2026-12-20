import { expect, Given, readDemoOrderFile, selectOrderFile, When } from '../../fixtures';

Given('I logged in with the access code of the server', async ({ page }) => {
  const accessCode = process.env['VOILA_ACCESS_CODE'];

  if (!accessCode) {
    throw new Error('Set VOILA_ACCESS_CODE to the access code of the server.');
  }

  await page.getByLabel('Toegangscode', { exact: true }).fill(accessCode);
  await page.getByRole('button', { name: 'Inloggen' }).click();
  await expect(page.getByRole('button', { name: 'CSV-bestand kiezen' })).toBeVisible();
});

When(
  'I select the demo order file without the column {string}',
  async ({ page }, columnName: string) => {
    const demoOrderFileContent = readDemoOrderFile();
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
