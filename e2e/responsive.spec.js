import { test, expect } from '@playwright/test';

// Phase 3 acceptance: the phone hero order, tablet section navigation, and horizontal overflow.

async function box(locator) {
  const b = await locator.boundingBox();
  if (!b) throw new Error('element has no layout box');
  return b;
}

test.describe('hero on a phone (390×844)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const [label, path] of [
    ['English', '/'],
    ['Indonesian', '/id/'],
  ]) {
    test(`${label}: headline, CTAs and proof strip are visible without scrolling`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const pieces = {
        headline: await box(page.locator('#hero-heading')),
        workCta: await box(page.locator('#hero a[href="#projects"]')),
        cvCta: await box(page.locator('#hero button').first()),
        proof: await box(page.locator('#hero dl')),
      };
      for (const [name, b] of Object.entries(pieces)) {
        expect(b.y, `${name} top edge`).toBeGreaterThanOrEqual(0);
        expect(b.y + b.height, `${name} bottom edge`).toBeLessThanOrEqual(844);
      }
    });
  }

  test('the proof strip comes before the portrait on a phone', async ({ page }) => {
    await page.goto('/');
    const proof = await box(page.locator('#hero dl'));
    const portrait = await box(page.locator('#hero figure'));
    expect(proof.y).toBeLessThan(portrait.y);
  });
});

test.describe('hero on a desktop (1280×800)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('the portrait sits beside the text, with the proof strip below both', async ({ page }) => {
    await page.goto('/');
    const text = await box(page.locator('#hero-heading'));
    const portrait = await box(page.locator('#hero figure'));
    const proof = await box(page.locator('#hero dl'));
    expect(portrait.x).toBeGreaterThan(text.x + text.width - 1);
    expect(proof.y).toBeGreaterThan(portrait.y + portrait.height - 1);
  });
});

test.describe('section navigation on tablets', () => {
  test('the pill bar reaches a section in one tap at 834 wide', async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 900 });
    await page.goto('/');
    const pills = page.locator('#section-pills');
    await expect(pills).toBeVisible();
    await pills.locator('a[href="#projects"]').click();
    await expect(page.locator('#projects')).toBeInViewport();
    // Anchored sections land below the pill bar, not under it.
    const section = await box(page.locator('#projects'));
    expect(section.y).toBeGreaterThanOrEqual(60);
    expect(section.y).toBeLessThanOrEqual(160);
  });

  test('at 1024 the navbar carries the links, and the pill bar stays hidden', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    await expect(page.locator('#section-pills')).toBeHidden();
    const link = page.locator('header nav a[href="#projects"]');
    await expect(link).toBeVisible();
    await link.click();
    await expect(page.locator('#projects')).toBeInViewport();
  });

  test('the pill bar slides away on scroll down and returns on the way up', async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 900 });
    await page.goto('/');
    const pills = page.locator('#section-pills');
    await expect(pills).not.toHaveAttribute('inert', '');
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
    await expect(pills).toHaveAttribute('inert', '');
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
    await expect(pills).not.toHaveAttribute('inert', '');
  });
});

test.describe('experience tabs', () => {
  test('a row of tabs on a tablet, with the detail below', async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 1000 });
    await page.goto('/');
    await expect(page.locator('#experience [role="tablist"]')).toHaveAttribute('aria-orientation', 'horizontal');
    const tabs = page.getByRole('tab');
    // One tab per experience; the phone accordion lists the same entries.
    await expect(tabs).toHaveCount(await page.locator('#experience h3 > button').count());
    const [first, second] = [await box(tabs.nth(0)), await box(tabs.nth(1))];
    expect(Math.abs(first.y - second.y), 'first two tabs share a row').toBeLessThan(2);
    await expect(page.locator('#experience h3 > button').first()).toBeHidden();
  });

  test('a list down the side on a desktop, driven by the arrow keys', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await expect(page.locator('#experience [role="tablist"]')).toHaveAttribute('aria-orientation', 'vertical');
    const tabs = page.getByRole('tab');
    await tabs.nth(0).focus();
    await page.keyboard.press('ArrowDown');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', await tabs.nth(1).getAttribute('id'));
  });

  test('on a phone the tabs become an accordion', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('tab').first()).toBeHidden();
    await expect(page.locator('#experience h3 > button').first()).toBeVisible();
  });
});

test.describe('about: paragraphs 3–4 fold below 768px', () => {
  test('on a phone they sit behind a toggle that opens them', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const toggle = page.locator('#about button[aria-controls]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const region = page.locator(`[id="${await toggle.getAttribute('aria-controls')}"]`);
    await expect(region).toHaveAttribute('inert', '');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(region).not.toHaveAttribute('inert', '');
  });

  test('from 768px every paragraph shows and the toggle is gone', async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 1000 });
    await page.goto('/');
    const toggle = page.locator('#about button[aria-controls]');
    await expect(toggle).toBeHidden();
    const region = page.locator(`[id="${await toggle.getAttribute('aria-controls')}"]`);
    await expect(region).not.toHaveAttribute('inert', '');
    await expect(region.locator('p').last()).toBeVisible();
  });
});

test.describe('projects archive bento', () => {
  // Archive cards settle with a short entrance; wait for it before reading positions.
  async function settle(cards, count) {
    for (let i = 0; i < count; i++) await expect(cards.nth(i)).toHaveCSS('opacity', '1');
  }

  test('on a desktop: a tall card, two short ones beside it, then a full-width card', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const grid = page.getByRole('list', { name: /more projects|proyek lainnya/i });
    await grid.scrollIntoViewIfNeeded();
    const cards = grid.locator(':scope > li');
    expect(await cards.count()).toBeGreaterThanOrEqual(4);
    await settle(cards, 4);
    const g = await box(grid);
    const [t, s1, s2, w] = await Promise.all([0, 1, 2, 3].map((i) => box(cards.nth(i))));
    expect(t.width / g.width).toBeCloseTo(7 / 12, 1);
    expect(s1.width / g.width).toBeCloseTo(5 / 12, 1);
    expect(w.width / g.width).toBeCloseTo(1, 1);
    expect(s1.x).toBeGreaterThan(t.x + t.width - 1);
    expect(s2.y).toBeGreaterThan(s1.y + s1.height - 1);
    expect(t.height, 'the tall card spans both rows').toBeGreaterThan(s1.height * 1.5);
    expect(w.y).toBeGreaterThan(s2.y + s2.height - 1);
  });

  test('on a phone one column, and from 640px two columns', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const grid = page.getByRole('list', { name: /more projects|proyek lainnya/i });
    await grid.scrollIntoViewIfNeeded();
    const cards = grid.locator(':scope > li');
    await settle(cards, 2);
    const [a, b] = [await box(cards.nth(0)), await box(cards.nth(1))];
    expect(Math.abs(a.x - b.x), 'one column: same left edge').toBeLessThan(2);
    expect(b.y).toBeGreaterThan(a.y + a.height - 1);

    await page.setViewportSize({ width: 834, height: 1000 });
    await settle(cards, 2);
    const [c, d] = [await box(cards.nth(0)), await box(cards.nth(1))];
    expect(Math.abs(c.y - d.y), 'two columns: first row shared').toBeLessThan(2);
    expect(d.x).toBeGreaterThan(c.x + c.width - 1);
  });
});

test.describe('credential previews', () => {
  test('the first certificate rows show previews that load', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const thumbs = page.locator('#education img[src*="/certificate/thumbs/"]');
    const count = await thumbs.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < Math.min(count, 3); i++) {
      await thumbs.nth(i).scrollIntoViewIfNeeded();
      await expect
        .poll(() => thumbs.nth(i).evaluate((img) => (img.complete ? img.naturalWidth : 0)))
        .toBeGreaterThan(0);
    }
  });

  test('every certificate row is visible after "Show all" and after a search', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const rows = page.locator('#education ul.divide-y > li');
    const hiddenRows = () => rows.evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== '1').length);
    await page.locator('#education ul.divide-y').first().scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /Show all \d+ certifications|Tampilkan semua \d+ sertifikasi/ }).click();
    await expect.poll(() => rows.count()).toBeGreaterThan(10);
    await expect.poll(hiddenRows).toBe(0);
    await page.locator('#cert-search').fill('e');
    await expect.poll(hiddenRows).toBe(0);
  });
});

test('no horizontal scroll from 320 to 1920 wide', async ({ page }) => {
  for (const width of [320, 390, 768, 834, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
  }
});
