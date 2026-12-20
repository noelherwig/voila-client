import { expect, Given, type Page, Then, When } from '../../fixtures';

/** A small order file. The app does not read the content in this slice. */
const ORDER_FILE_CONTENT = 'vestiging,vervoerder,beloofde_leverdatum,werkelijke_leverdatum\n';

Given('I selected the order file {string}', async ({ page }, fileName: string) => {
  await selectOrderFile(page, fileName);
  await expect(getSelectedOrderFile(page)).toContainText(fileName);
});

When('I select the order file {string}', async ({ page }, fileName: string) => {
  await selectOrderFile(page, fileName);
});

Given('I removed the order file', async ({ page }) => {
  await removeOrderFile(page);
  await expect(getSelectedOrderFile(page)).toBeHidden();
});

When('I remove the order file', async ({ page }) => {
  await removeOrderFile(page);
});

Then('I see the order file {string}', async ({ page }, fileName: string) => {
  await expect(getSelectedOrderFile(page)).toContainText(fileName);
});

Then('I do not see an order file', async ({ page }) => {
  await expect(getSelectedOrderFile(page)).toBeHidden();
});

Then('I see the message {string}', async ({ page }, message: string) => {
  await expect(page.getByRole('alert')).toHaveText(message);
});

async function selectOrderFile(page: Page, fileName: string): Promise<void> {
  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.getByLabel('CSV-bestand kiezen').click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles({
    name: fileName,
    mimeType: 'text/csv',
    buffer: Buffer.from(ORDER_FILE_CONTENT),
  });
}

async function removeOrderFile(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'CSV-bestand verwijderen' }).click();
}

function getSelectedOrderFile(page: Page) {
  return page.getByRole('group', { name: 'Gekozen CSV-bestand' });
}
