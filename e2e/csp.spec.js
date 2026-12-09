import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// The Content-Security-Policy-Report-Only value from vercel.json. `vite preview` does not read
// vercel.json, so the policy is attached here to each document response. Any violation the policy
// would report, on the pages and dialogs below, fails the test.
const config = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8'));
const CSP = config.headers
  .find((rule) => rule.source === '/(.*)')
  .headers.find((h) => h.key === 'Content-Security-Policy-Report-Only').value;

async function withPolicy(page) {
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy-report-only': CSP },
    });
  });
  await page.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspViolations.push(`${e.violatedDirective} <- ${e.blockedURI || e.sample || '(inline)'}`);
    });
  });
}

const violations = (page) => page.evaluate(() => window.__cspViolations);

test.describe('content security policy (report-only)', () => {
  test('the policy in vercel.json reports no violations on the main routes', async ({ page }) => {
    await withPolicy(page);
    for (const route of ['/', '/id/', '/work/fintrack-ai/', '/id/work/fintrack-ai/']) {
      await page.goto(route);
      await expect(page.locator('html')).toHaveAttribute('data-ambient', /^(on|paused)$/);
      await expect.poll(() => violations(page), { message: route }).toEqual([]);
    }
  });

  test('the palette, the case study and the CV dialog report no violations', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await withPolicy(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-ambient', /^(on|paused)$/);

    await page.keyboard.press('Control+K');
    await page.locator('[cmdk-input]').fill('open cv');
    await page.getByRole('option', { name: /open cv/i }).click();
    await expect(page.getByRole('dialog').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // A PDF certificate renders through pdf.js (its worker and CMaps), which is the main CSP risk.
    await page.getByRole('button', { name: /^View: Google AI Professional Certificate/ }).click();
    await expect(page.getByRole('dialog').first().locator('canvas').first()).toBeVisible({ timeout: 15000 });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.locator('#projects ul.grid a[href^="/work/"]').first().click();
    await expect(page.getByRole('dialog').first()).toBeVisible();
    await expect.poll(() => violations(page)).toEqual([]);
  });
});
