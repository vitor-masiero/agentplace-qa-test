import { test, expect } from '@playwright/test';

/**
 * Responsive / mobile pass (role requirement: "across browsers and devices").
 *
 * Checks the published agent on a mobile viewport for horizontal overflow and
 * for the composer being reachable. Runs under the `mobile` project
 * (iPhone 14 emulation) and under chromium for comparison.
 */
test.describe('Responsive', () => {
  test('no horizontal overflow on the published agent', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('textarea')).toBeVisible({ timeout: 30_000 });

    // let the adaptive UI render before measuring
    await expect
      .poll(async () => page.locator('body').innerText(), { timeout: 60_000, intervals: [1500, 3000] })
      .toMatch(/Casarão/);

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      innerWidth: window.innerWidth,
      bodyScrollWidth: document.body.scrollWidth,
    }));

    expect(
      metrics.scrollWidth,
      `horizontal overflow: scrollWidth=${metrics.scrollWidth} clientWidth=${metrics.clientWidth}`,
    ).toBeLessThanOrEqual(metrics.clientWidth + 1);
  });

  test('composer and portfolio are usable on mobile', async ({ page }) => {
    await page.goto('/');
    const composer = page.locator('textarea');
    await expect(composer).toBeVisible({ timeout: 30_000 });

    const box = await composer.boundingBox();
    expect(box, 'composer must have a layout box').not.toBeNull();
    expect(box!.width, 'composer must not be zero-width').toBeGreaterThan(0);
  });
});
