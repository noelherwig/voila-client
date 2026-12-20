import { When } from '../../fixtures';

When('I log in with the access code {string}', async ({ page }, accessCode: string) => {
  await page.getByLabel('Toegangscode', { exact: true }).fill(accessCode);
  await page.getByRole('button', { name: 'Inloggen' }).click();
});

When('I choose {string}', async ({ page }, name: string) => {
  await page.getByRole('button', { name }).click();
});
