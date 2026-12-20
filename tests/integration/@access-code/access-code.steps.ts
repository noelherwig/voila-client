import { expect, Given, Then, When } from '../../fixtures';

When('I save the access code {string}', async ({ page }, accessCode: string) => {
  await page.getByLabel('Toegangscode', { exact: true }).fill(accessCode);
  await page.getByRole('button', { name: 'Opslaan' }).click();
});

Given('I chose {string}', async ({ page }, name: string) => {
  await page.getByRole('button', { name }).click();
});

When('I choose {string}', async ({ page }, name: string) => {
  await page.getByRole('button', { name }).click();
});

Then('I see the field {string}', async ({ page }, label: string) => {
  await expect(page.getByLabel(label, { exact: true })).toBeVisible();
});

Then('I do not see the field {string}', async ({ page }, label: string) => {
  await expect(page.getByLabel(label, { exact: true })).toBeHidden();
});

Then('I see the hint {string}', async ({ page }, hint: string) => {
  await expect(page.getByText(hint)).toBeVisible();
});

Then('I do not see the hint {string}', async ({ page }, hint: string) => {
  await expect(page.getByText(hint)).toBeHidden();
});
