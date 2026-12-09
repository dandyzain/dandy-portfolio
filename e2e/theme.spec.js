import { test, expect } from '@playwright/test';

// Records each view transition the theme change starts, with its origin and radius.
async function spyOnViewTransitions(page) {
  await page.evaluate(() => {
    window.__viewTransitions = [];
    const native = document.startViewTransition.bind(document);
    document.startViewTransition = (update) => {
      const s = document.documentElement.style;
      window.__viewTransitions.push({
        x: parseFloat(s.getPropertyValue('--vt-x')),
        y: parseFloat(s.getPropertyValue('--vt-y')),
        r: parseFloat(s.getPropertyValue('--vt-r')),
      });
      return native(update);
    };
  });
}

test.describe('theme change reveals from the control (motion allowed)', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the new theme opens as a circle centred on the pressed control', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await spyOnViewTransitions(page);

    const toggle = page.getByRole('button', { name: /mode/i }).first();
    const box = await toggle.boundingBox();
    await toggle.click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // The reveal itself is a CSS animation on the new view; it runs for about half a second.
    const running = await page.evaluate(async () => {
      await new Promise((r) => setTimeout(r, 120));
      return document
        .getAnimations({ subtree: true })
        .map((a) => a.animationName)
        .filter(Boolean);
    });
    expect(running).toContain('theme-reveal');

    const [origin] = await page.evaluate(() => window.__viewTransitions);
    expect(origin.x).toBeCloseTo(box.x + box.width / 2, 0);
    expect(origin.y).toBeCloseTo(box.y + box.height / 2, 0);
    // The radius reaches the farthest corner from the control.
    expect(origin.r).toBeGreaterThanOrEqual(Math.hypot(1280 - origin.x, 900 - origin.y) - 1);
  });
});

test.describe('theme change under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the theme switches at once and no view transition is started', async ({ page }) => {
    await page.goto('/');
    await spyOnViewTransitions(page);
    await page.getByRole('button', { name: /mode/i }).first().click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    expect(await page.evaluate(() => window.__viewTransitions.length)).toBe(0);
  });
});
