import { test, expect } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * File attachment (platform surface) — the published agent exposes an
 * "Attach files" control and a file input. Uploading a small text file must
 * not raise page errors and must leave the conversation usable.
 */
test.describe('Attachment', () => {
  test('attaching a small text file does not break the agent page', async ({ page }) => {
    const dir = mkdtempSync(join(tmpdir(), 'agentplace-qa-'));
    const file = join(dir, 'notes.txt');
    writeFileSync(file, 'Testing note: the candidate is Jose Vitor Masiero.\n');

    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await expect(page.locator('textarea')).toBeVisible({ timeout: 30_000 });

    const input = page.locator('input[type="file"]').first();
    await expect(input).toBeAttached({ timeout: 15_000 });
    await input.setInputFiles(file);

    // the agent must remain usable after the upload
    await page.waitForTimeout(4000);
    await expect(page.locator('textarea')).toBeVisible();
    const body = await page.locator('body').innerText();
    expect(body.length).toBeGreaterThan(50);

    expect(errors.filter((e) => !e.includes('text/event-stream')), 'no page errors from upload').toEqual([]);
  });
});
