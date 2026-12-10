import { test, expect } from '@playwright/test';

// Records the dialog cover's box on every frame for `ms` milliseconds. Started
// before the click, so the morph is observed from its first frame.
async function sampleCover(page, ms) {
  await page.evaluate((duration) => {
    window.__coverSamples = [];
    const start = performance.now();
    const tick = () => {
      const el = document.querySelector('[role="dialog"] [data-case-cover]');
      if (el) {
        const r = el.getBoundingClientRect();
        window.__coverSamples.push({ x: r.left, y: r.top, w: r.width, h: r.height });
      }
      if (performance.now() - start < duration) requestAnimationFrame(tick);
    };
    tick();
  }, ms);
}

const boxDistance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h);

const archiveCard = (page) => page.locator('#projects ul.grid a[href^="/work/"]').first();

test.describe('case study cover morph (motion allowed)', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the dialog cover starts at the card that opened it and then settles at its frame', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const card = archiveCard(page);
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const box = await card.locator('div.overflow-hidden.bg-surface-2').first().boundingBox();
    const from = { x: box.x, y: box.y, w: box.width, h: box.height };

    await sampleCover(page, 3000);
    await card.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.waitForTimeout(3100);

    const samples = await page.evaluate(() => window.__coverSamples);
    expect(samples.length).toBeGreaterThan(5);
    const first = samples[0];
    const last = samples[samples.length - 1];
    // Starts nearer the card's cover than the final frame, and ends at the dialog's frame.
    expect(boxDistance(first, from)).toBeLessThan(boxDistance(first, last));
    expect(first.w).toBeLessThan(last.w - 100);
    expect(boxDistance(samples[samples.length - 1], samples[samples.length - 2])).toBeLessThan(1);
  });

  test('Escape closes the case study and returns focus to the card that opened it', async ({ page }) => {
    await page.goto('/');
    const card = archiveCard(page);
    await card.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(card).toBeFocused();
  });

  test('browser Back closes the case study and returns focus to the card that opened it', async ({ page }) => {
    await page.goto('/');
    const card = archiveCard(page);
    await card.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(card).toBeFocused();
  });
});

test.describe('case study cover under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no morph: the cover is already at its final frame on the first frame', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const card = archiveCard(page);
    await card.scrollIntoViewIfNeeded();

    await sampleCover(page, 1200);
    await card.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.waitForTimeout(1300);

    const samples = await page.evaluate(() => window.__coverSamples);
    expect(samples.length).toBeGreaterThan(2);
    expect(boxDistance(samples[0], samples[samples.length - 1])).toBeLessThan(2);
  });
});

test.describe('case study contents and reading bar', () => {
  test('a contents jump lands on its section and focuses its heading; the reading bar fills at the end', async ({
    page,
  }) => {
    await page.goto('/work/fintrack-ai/');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const toc = dialog.getByRole('navigation', { name: 'On this page' });
    await expect(toc).toBeVisible();

    // Second entry ("What I built"): a section near the end of the body cannot scroll to the top.
    const jump = toc.getByRole('button').nth(1);
    const label = (await jump.textContent()).trim();
    await jump.click();

    const heading = dialog.getByRole('heading', { name: label, level: 3 });
    await expect(heading).toBeFocused();
    // In view inside the scrolling body (it may stop short of the top when it is near the end).
    const place = await heading.evaluate((h) => {
      const body = h.closest('.overflow-y-auto');
      const b = body.getBoundingClientRect();
      return { top: h.getBoundingClientRect().top - b.top, height: b.height, scrolled: body.scrollTop };
    });
    expect(place.top).toBeGreaterThanOrEqual(0);
    expect(place.top).toBeLessThan(place.height);
    expect(place.scrolled).toBeGreaterThan(0);

    const body = dialog.locator('.overflow-y-auto').first();
    await body.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    const bar = dialog.locator('div.sticky[aria-hidden="true"]').first();
    await expect.poll(() => bar.evaluate((el) => getComputedStyle(el).transform)).toMatch(/^matrix\(1, 0, 0, 1,/);
  });
});
