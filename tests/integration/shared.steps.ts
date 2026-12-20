import { expect, Given, Then, toAppUrl, When } from '../fixtures';

Given('I open the dashboard', async ({ page }) => {
  await page.goto(toAppUrl('/'));
});

Given('I open the page {string}', async ({ page }, path: string) => {
  await page.goto(toAppUrl(path));
});

Given('I saved the access code {string}', async ({ page }, accessCode: string) => {
  await page.getByLabel('Toegangscode', { exact: true }).fill(accessCode);
  await page.getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.getByLabel('CSV-bestand kiezen')).toBeVisible();
});

When('I follow the link {string}', async ({ page }, name: string) => {
  await page.getByRole('link', { name }).click();
});

When('I reload the page', async ({ page }) => {
  await page.reload();
});

Then('I am on the page {string}', async ({ page }, path: string) => {
  await expect(page).toHaveURL(toAppUrl(path));
});

Then('the page title is {string}', async ({ page }, title: string) => {
  await expect(page).toHaveTitle(title);
});

Then('I see the message {string}', async ({ page }, message: string) => {
  await expect(page.getByRole('alert')).toHaveText(message);
});

Then('I see the field {string}', async ({ page }, label: string) => {
  await expect(page.getByLabel(label, { exact: true })).toBeVisible();
});

Then('the main heading is {string}', async ({ page }, text: string) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(text);
});

Then('the page does not scroll sideways', async ({ page }) => {
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    )
    .toBe(0);
});

Then('the page has no accessibility violations', async ({ expectAccessible }) => {
  await expectAccessible();
});
