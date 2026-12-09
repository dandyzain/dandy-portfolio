import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectNoAxeViolations(page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const found = results.violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.nodes
        .slice(0, 3)
        .map((n) => n.target.join(' '))
        .join(' | ')}`
  );
  expect(found).toEqual([]);
}

test.describe('accessibility (axe, WCAG 2.2 AA)', () => {
  test('English home, light theme', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('dandy_portfolio_theme', 'light'));
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('English home, dark theme', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('dandy_portfolio_theme', 'dark'));
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('Indonesian home', async ({ page }) => {
    await page.goto('/id/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('case study dialog', async ({ page }) => {
    await page.goto('/work/fintrack-ai/');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    // Wait for the entrance transition so contrast is measured on the final colors.
    await page.waitForFunction(() => {
      const d = document.querySelector('[role="dialog"]');
      return d && getComputedStyle(d).opacity === '1';
    });
    await expectNoAxeViolations(page);
  });

  // Phone layout: some footer labels only render from sm up, so their buttons need a name below it.
  test('case study dialog on a phone (390 wide)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/work/fintrack-ai/');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.waitForFunction(() => {
      const d = document.querySelector('[role="dialog"]');
      return d && getComputedStyle(d).opacity === '1';
    });
    await expectNoAxeViolations(page);
  });
});
