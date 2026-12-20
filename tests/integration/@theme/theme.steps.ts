import { expect, Given, Then, When } from '../../fixtures';

Given('my operating system prefers the {word} color scheme', async ({ page }, scheme: string) => {
  if (scheme !== 'light' && scheme !== 'dark') {
    throw new Error(`Unknown color scheme "${scheme}", use "light" or "dark"`);
  }

  await page.emulateMedia({ colorScheme: scheme });
});

When('I choose the {string} theme', async ({ page }, name: string) => {
  await page.getByRole('button', { name: 'Thema wijzigen' }).click();
  const option = page.getByRole('menuitemradio', { name });
  await option.click();
  // Wait until the page shows the choice. The app has then applied and stored the theme.
  await expect(option).toBeChecked();
  await page.keyboard.press('Escape');
  // Wait until the color transitions end. Otherwise axe measures the contrast of mixed colors.
  await page.waitForFunction(() => document.getAnimations().length === 0);
});

Then('the dark theme is active', async ({ page }) => {
  await expect(page.locator('html')).toHaveClass(/dark/);
});

Then('the dark theme is not active', async ({ page }) => {
  await expect(page.locator('html')).not.toHaveClass(/dark/);
});
