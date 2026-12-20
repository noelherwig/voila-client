import { expect, Given, Then, toAppUrl, When } from '../../fixtures';

const SMALL_SCREEN = { width: 390, height: 844 };

Given('I open the dashboard on a small screen', async ({ page }) => {
  await page.setViewportSize(SMALL_SCREEN);
  await page.goto(toAppUrl('/'));
});

When('I follow the link {string} with the keyboard', async ({ page }, name: string) => {
  await page.getByRole('link', { name }).focus();
  await page.keyboard.press('Enter');
});

Then('I see the text {string}', async ({ page }, text: string) => {
  await expect(page.getByText(text, { exact: true })).toBeVisible();
});

Then('I see the link {string}', async ({ page }, name: string) => {
  await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
});

Then('I see the button {string}', async ({ page }, name: string) => {
  await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
});

Then('the menu marks {string} as the current page', async ({ page }, name: string) => {
  await expect(
    page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name, exact: true }),
  ).toHaveAttribute('aria-current', 'page');
});

Then('the main content has the focus', async ({ page }) => {
  await expect(page.getByRole('main')).toBeFocused();
});
