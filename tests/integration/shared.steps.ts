import { expect, Given, Then, toAppUrl, When } from '../fixtures';

Given('I open the home page', async ({ page }) => {
  await page.goto(toAppUrl('/'));
});

Given('I open the page {string}', async ({ page }, path: string) => {
  await page.goto(toAppUrl(path));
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

Then('the main heading is {string}', async ({ page }, text: string) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(text);
});

Then('the page has no accessibility violations', async ({ expectAccessible }) => {
  await expectAccessible();
});
