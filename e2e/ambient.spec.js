import { test, expect } from '@playwright/test';

test.describe('ambient motion control', () => {
  test('the footer toggle pauses the loops and remembers the choice', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Ambient motion' });
    await toggle.scrollIntoViewIfNeeded();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-ambient', 'paused');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-ambient', 'paused');
    await expect(page.getByRole('button', { name: 'Ambient motion' })).toHaveAttribute('aria-pressed', 'false');
  });

  test('paused state stops the status ring before first paint', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('dandy_portfolio_motion', 'paused'));
    await page.goto('/');
    const ring = page.locator('.status-ping').first();
    await expect(ring).toHaveCSS('animation-name', 'none');
  });
});
