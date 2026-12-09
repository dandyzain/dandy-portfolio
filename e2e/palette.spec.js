import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const trigger = (page) => page.getByRole('button', { name: 'Command menu' });
const palette = (page) => page.getByRole('dialog', { name: 'Jump to' });
// cmdk's own input: the page also has a contact <select> with the combobox role.
const search = (page) => page.locator('[cmdk-input]');
// The Ctrl+K listener is attached in an effect that runs after the first render; the theme and
// motion providers set data-ambient on the same commit, so wait for it before pressing keys.
const ready = (page) => expect(page.locator('html')).toHaveAttribute('data-ambient', /^(on|paused)$/);

test.describe('command palette (desktop)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await ready(page);
  });

  test('Ctrl+K opens it with the search field focused; Escape closes it and returns focus to the trigger', async ({
    page,
  }) => {
    await trigger(page).focus();
    await page.keyboard.press('Control+K');
    await expect(palette(page)).toBeVisible();
    await expect(search(page)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(palette(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
  });

  test('the trigger opens it too, and a second Ctrl+K closes it', async ({ page }) => {
    await trigger(page).click();
    await expect(palette(page)).toBeVisible();
    await search(page).press('Control+K');
    await expect(palette(page)).toBeHidden();
  });

  test('arrow keys move through the list and Enter jumps to a section', async ({ page }) => {
    await page.keyboard.press('Control+K');
    await search(page).press('ArrowDown');
    await search(page).press('Enter');
    await expect(palette(page)).toBeHidden();
    await expect(page).toHaveURL(/#experience$/);
  });

  test('typing filters, and Enter opens the matching case study', async ({ page }) => {
    await page.keyboard.press('Control+K');
    await search(page).fill('fintrack');
    await search(page).press('Enter');
    await expect(page).toHaveURL(/\/work\/fintrack-ai\/?$/);
    await expect(page.getByRole('dialog', { name: /fintrack/i })).toBeVisible();
  });

  test('the theme action switches the theme', async ({ page }) => {
    const html = page.locator('html');
    const wasDark = await html.evaluate((el) => el.classList.contains('dark'));
    await page.keyboard.press('Control+K');
    await search(page).fill('mode');
    await page.getByRole('option', { name: /mode/i }).first().click();
    await expect.poll(() => html.evaluate((el) => el.classList.contains('dark'))).toBe(!wasDark);
  });

  test('the motion action pauses and resumes ambient motion', async ({ page }) => {
    const html = page.locator('html');
    const was = await html.getAttribute('data-ambient');
    await page.keyboard.press('Control+K');
    await search(page).fill('ambient');
    await page.getByRole('option', { name: /ambient motion/i }).click();
    await expect(html).toHaveAttribute('data-ambient', was === 'paused' ? 'on' : 'paused');
  });

  test('the language action switches to Indonesian', async ({ page }) => {
    await page.keyboard.press('Control+K');
    await search(page).fill('bahasa');
    await page.getByRole('option', { name: /Bahasa Indonesia/ }).click();
    await expect(page).toHaveURL(/\/id\/?$/);
  });

  test('copy email writes an address to the clipboard and confirms it', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.keyboard.press('Control+K');
    await search(page).fill('copy email');
    await page.getByRole('option', { name: /copy email/i }).click();
    await expect(page.getByText('Email copied to clipboard')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^[^\s@]+@[^\s@]+$/);
  });

  test('the open CV action opens the CV dialog', async ({ page }) => {
    await page.keyboard.press('Control+K');
    await search(page).fill('open cv');
    await page.getByRole('option', { name: /open cv/i }).click();
    await expect(page.getByRole('dialog').first()).toBeVisible();
    await expect(search(page)).toHaveCount(0);
  });

  test('Ctrl+K does nothing while a case study is open', async ({ page }) => {
    await page.locator('#projects ul.grid a[href^="/work/"]').first().click();
    await expect(page.getByRole('dialog').first()).toBeVisible();
    await page.keyboard.press('Control+K');
    await expect(search(page)).toHaveCount(0);
  });

  test('the open palette has no axe violations', async ({ page }) => {
    await page.keyboard.press('Control+K');
    await expect(palette(page)).toBeVisible();
    // The panel fades in (opacity is allowed under reduced motion). Let it finish, or axe reads partly transparent text.
    await expect(palette(page)).toHaveCSS('opacity', '1');
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    const found = results.violations.map(
      (v) =>
        `${v.id} (${v.impact}): ${v.nodes
          .slice(0, 4)
          .map((n) => `${n.target.join(' ')} [${n.any[0]?.message ?? ''}]`)
          .join(' | ')}`
    );
    expect(found, found.join('\n')).toEqual([]);
  });
});

test.describe('command palette under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('it opens at its final position with no transform', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await ready(page);
    await page.keyboard.press('Control+K');
    const panel = palette(page);
    await expect(panel).toBeVisible();
    expect(await panel.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  });
});
