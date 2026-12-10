import { test, expect } from '@playwright/test';

// Errors from third-party analytics that only exist on the Vercel domain are
// expected on a local preview server.
const IGNORED_CONSOLE = [/\/_vercel\//, /va\.vercel-scripts\.com/];

function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    const where = msg.location().url;
    if (IGNORED_CONSOLE.some((re) => re.test(text) || re.test(where))) return;
    errors.push(`console: ${text} (${where || 'no url'})`);
  });
  return errors;
}

test.describe('routes', () => {
  test('English home renders with lang="en" and a level-1 heading', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await expect(page).toHaveTitle(/Dandy Rahmat Zain/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Indonesian home sets lang="id"', async ({ page }) => {
    await page.goto('/id/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  });

  test('unknown paths show the not-found screen', async ({ page }) => {
    await page.goto('/this-route-does-not-exist/');
    await expect(page.getByText('SIGNAL LOST')).toBeVisible();
  });

  test('a deep-linked case study opens as a dialog; Escape closes it and returns home', async ({ page }) => {
    await page.goto('/work/fintrack-ai/');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe('theme', () => {
  test('the theme toggle switches the dark class on <html>', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('dandy_portfolio_theme', 'light'));
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).not.toHaveClass(/\bdark\b/);
    await page.getByRole('button', { name: 'Switch to dark mode' }).first().click();
    await expect(html).toHaveClass(/\bdark\b/);
  });
});
