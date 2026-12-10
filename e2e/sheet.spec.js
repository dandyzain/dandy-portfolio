import { test, expect } from '@playwright/test';

const archiveCard = (page) => page.locator('#projects ul.grid a[href^="/work/"]').first();
const handle = (page) => page.locator('[data-sheet-handle]');

// Drags the sheet's grab handle down with touch input. Steps are spaced in time so the
// flick velocity stays realistic: a slow drag must not count as a flick.
async function dragHandleDown(page, dy, steps, stepDelayMs) {
  const box = await handle(page).boundingBox();
  const x = box.x + box.width / 2;
  const y0 = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
  for (let i = 1; i <= steps; i++) {
    await new Promise((resolve) => setTimeout(resolve, stepDelayMs));
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: y0 + (dy * i) / steps }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test.describe('phone sheet: drag to dismiss (touch, below sm)', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await archiveCard(page).tap();
    await expect(page.getByRole('dialog').first()).toBeVisible();
  });

  test('the sheet has a grab handle on a touch phone', async ({ page }) => {
    expect(await page.evaluate(() => matchMedia('(max-width: 639px) and (pointer: coarse)').matches)).toBe(true);
    await expect(handle(page)).toHaveCount(1);
  });

  test('a short, slow drag springs back and the sheet stays open', async ({ page }) => {
    const dialog = page.getByRole('dialog').first();
    const before = (await dialog.boundingBox()).y;
    await dragHandleDown(page, 40, 4, 60);
    await expect.poll(async () => Math.abs((await dialog.boundingBox()).y - before)).toBeLessThan(2);
    await expect(dialog).toBeVisible();
  });

  test('Escape still closes the sheet', async ({ page }) => {
    const dialog = page.getByRole('dialog').first();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});

test.describe('phone sheet: dismissal by drag', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });

  test('dragging the handle past the threshold closes the case study and restores the URL', async ({ page }) => {
    await page.goto('/');
    await archiveCard(page).tap();
    const dialog = page.getByRole('dialog').first();
    await expect(dialog).toBeVisible();
    await dragHandleDown(page, 260, 8, 20);
    await expect(dialog).toBeHidden();
    expect(page.url()).not.toContain('/work/');
  });
});

test.describe('desktop dialogs have no grab handle', () => {
  test('a case study on desktop has no handle', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await archiveCard(page).click();
    await expect(page.getByRole('dialog').first()).toBeVisible();
    await expect(handle(page)).toHaveCount(0);
  });
});
