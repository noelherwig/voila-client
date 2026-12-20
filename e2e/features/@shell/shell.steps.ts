import { expect, Then, When } from '../../fixtures';

When('I follow the link {string} with the keyboard', async ({ page }, name: string) => {
  await page.getByRole('link', { name }).focus();
  await page.keyboard.press('Enter');
});

Then('the main content has the focus', async ({ page }) => {
  await expect(page.getByRole('main')).toBeFocused();
});
