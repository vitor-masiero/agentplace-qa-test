import { test, expect } from '@playwright/test';

/**
 * Known platform defect (BUG-001): the published agent's `/events` endpoint is
 * served as text/html, so the SSE transport fails — differently per engine
 * (Chromium/WebKit MIME abort, WebKit raises it as an uncaught exception,
 * Firefox reports a connection error). Allow-listed here so the suite reports
 * only *new* problems; the defect itself is tracked in bugs/001.
 */
const KNOWN_EVENTS_ERROR = /text\/event-stream|\/events|NetworkError|establish a connection|aborting the connection/i;

// BUG-013: the assets the published HTML references (favicon, web app
// manifest, Apple touch icon) all return 404 — visible as a console error in
// Safari/WebKit. Allow-listed so the suite surfaces only NEW problems.
const KNOWN_ASSET_ERROR = /site\.webmanifest|favicon|apple-touch-icon/;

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
      if (m.type() === 'error') consoleErrors.push(`${m.text()} @ ${m.location().url}`);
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

    const known = (e: string) => KNOWN_EVENTS_ERROR.test(e) || KNOWN_ASSET_ERROR.test(e);
    expect(pageErrors.filter((e) => !known(e)), 'no uncaught page errors').toEqual([]);
    const unknown = consoleErrors.filter((e) => !known(e)); // BUG-001, BUG-013
    expect(unknown, 'no console errors except known BUG-001 / BUG-013').toEqual([]);
  });
});
