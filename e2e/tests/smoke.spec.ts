import { test, expect } from '@playwright/test';

/**
 * Smoke — the published agent loads, shows the composer, presents the full
 * portfolio, and raises no uncaught page errors.
 *
 * Known allowance: BUG-001 (EventSource MIME mismatch) fires an error-level
 * console message on every load; it is allow-listed here and tracked in bugs/.
 */
test.describe('Smoke', () => {
  test('published agent loads with composer and full portfolio', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.goto('/');
    await expect(page.locator('textarea')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole('button', { name: 'Send' })).toBeVisible();

    // the greeting and portfolio cards stream in ("Getting ready…" first);
    // card text renders rent before code, so presence is order-independent
    const needles = [
      'Casarão Imóveis',
      'APT-12',
      'APT-34',
      'APT-07',
      'R$ 2.800',
      'R$ 4.500',
      'R$ 6.900',
    ];
    await expect
      .poll(
        async () => {
          const text = await page.locator('body').innerText();
          return needles.every((n) => text.includes(n));
        },
        { timeout: 60_000, intervals: [1500, 3000] },
      )
      .toBe(true);

    expect(pageErrors, 'no uncaught page errors').toEqual([]);
    const unknown = consoleErrors.filter((e) => !e.includes('text/event-stream')); // BUG-001
    expect(unknown, 'no console errors except known BUG-001').toEqual([]);
  });
});
