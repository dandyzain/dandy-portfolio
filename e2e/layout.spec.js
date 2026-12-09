import { test, expect } from '@playwright/test';

// Text the reader can see must stay at 12px or larger. The printable CV is
// display:none on screen, so it is skipped by the visibility check.
async function smallVisibleText(page) {
  return page.evaluate(() => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.textContent.trim()) continue;
      const el = node.parentElement;
      if (!el || el.closest('.print-only, script, style, [hidden]')) continue;
      if (el.getClientRects().length === 0) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 12) out.push(`${size}px <${el.tagName.toLowerCase()} class="${el.getAttribute('class') || ''}">`);
    }
    return out;
  });
}

test.describe('typography', () => {
  for (const [label, path] of [
    ['English home', '/'],
    ['Indonesian home', '/id/'],
  ]) {
    test(`no visible text below 12px on the ${label}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await smallVisibleText(page)).toEqual([]);
    });
  }
});

test.describe('touch layout on a coarse pointer', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('the case study close button is a 44px target', async ({ page }) => {
    await page.goto('/work/fintrack-ai/');
    const close = page.getByRole('dialog').getByRole('button', { name: 'Close' });
    await expect(close).toBeVisible();
    // Layout size, not bounding box: the dialog scales in, which would shrink the box.
    const { width, height } = await close.evaluate((el) => ({ width: el.offsetWidth, height: el.offsetHeight }));
    expect(width).toBeGreaterThanOrEqual(44);
    expect(height).toBeGreaterThanOrEqual(44);
  });

  test('contact fields are 16px so mobile browsers do not zoom on focus', async ({ page }) => {
    await page.goto('/');
    const field = page.locator('#contact input[type="text"], #contact input:not([type]), #contact textarea').first();
    await field.scrollIntoViewIfNeeded();
    const size = await field.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(16);
  });
});
