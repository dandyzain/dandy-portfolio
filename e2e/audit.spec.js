import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Requests to Vercel's analytics script are answered by Vercel, not by `vite preview`, so
// they 404 here. Nothing else is exempt.
const VERCEL_INSIGHTS = /\/_vercel\/insights\//;
const WIDTHS = [320, 390, 834, 1024, 1280, 1920];
const SAMPLES = ['/', '/id/', '/work/fintrack-ai/', '/id/work/fintrack-ai/'];

// Every prerendered route, as listed in the built sitemap (run after the build).
function routes() {
  const xml = readFileSync(resolve(process.cwd(), 'dist/sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1]);
}

test.describe('every prerendered route', () => {
  test('loads with no console error, page error or failed request', async ({ page }) => {
    const problems = {};
    for (const route of routes()) {
      const found = [];
      const onConsole = (msg) => {
        // A failed request is reported in full by the response and requestfailed listeners below.
        if (msg.type() === 'error' && !msg.text().startsWith('Failed to load resource')) {
          found.push(`console.error: ${msg.text()}`);
        }
        if (msg.type() === 'warning') found.push(`console.warning: ${msg.text()}`);
      };
      const onPageError = (err) => found.push(`pageerror: ${err.message}`);
      const onResponse = (res) => {
        if (res.status() >= 400 && !VERCEL_INSIGHTS.test(res.url())) found.push(`HTTP ${res.status()} ${res.url()}`);
      };
      const onFailed = (req) => {
        if (!VERCEL_INSIGHTS.test(req.url())) found.push(`failed ${req.url()}: ${req.failure()?.errorText}`);
      };
      page.on('console', onConsole);
      page.on('pageerror', onPageError);
      page.on('response', onResponse);
      page.on('requestfailed', onFailed);
      await page.goto(route);
      await expect(page.locator('html')).toHaveAttribute('data-ambient', /^(on|paused)$/);
      page.off('console', onConsole);
      page.off('pageerror', onPageError);
      page.off('response', onResponse);
      page.off('requestfailed', onFailed);
      if (found.length) problems[route] = found;
    }
    expect(problems).toEqual({});
  });
});

test.describe('layout', () => {
  test('no horizontal scroll from 320 to 1920 on the home pages and open case studies', async ({ page }) => {
    const overflow = [];
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of SAMPLES) {
        await page.goto(route);
        await expect(page.locator('html')).toHaveAttribute('data-ambient', /^(on|paused)$/);
        const { scroll, client } = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }));
        if (scroll > client) overflow.push(`${width}px ${route}: scrollWidth ${scroll} > clientWidth ${client}`);
      }
    }
    expect(overflow).toEqual([]);
  });
});
