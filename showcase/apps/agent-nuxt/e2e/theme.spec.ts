import { expect, test } from '@playwright/test';

/** Theme toggle: light-first tokens, `data-theme` switching and persistence. */
test.describe('theme', () => {
  test('switches to dark, persists across reload and restores light', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');

    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('button', { name: '切换到深色主题' })).toBeVisible();

    await page.getByRole('button', { name: '切换到深色主题' }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: '切换到浅色主题' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(await page.evaluate(() => localStorage.getItem('forge.theme'))).toBe('dark');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: '切换到浅色主题' })).toBeVisible();

    await page.getByRole('button', { name: '切换到浅色主题' }).click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => localStorage.getItem('forge.theme'))).toBe('light');
  });
});
