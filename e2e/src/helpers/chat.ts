import { Page, expect } from '@playwright/test';

/**
 * Chat helpers for the published-agent SUT.
 *
 * The agent UI is an LLM app: the composer is the single `textarea`, the send
 * control is `button[aria-label="Send"]`, and streaming is indicated by a
 * "Working…" element. Responses are non-deterministic, so assertions use
 * presence markers (never exact prose) and generous timeouts.
 */

export const COMPOSER = 'textarea';
export const SEND_BUTTON = 'button[aria-label="Send"]';

/** Type a message into the composer and send it. */
export async function ask(page: Page, message: string): Promise<void> {
  await page.locator(COMPOSER).fill(message);
  await page.locator(SEND_BUTTON).click();
}

/**
 * Extract the agent's reply text for a given prompt from the page body.
 * Scopes to everything after the LAST occurrence of the prompt suffix, so
 * earlier conversation history (which echoes the prompt) does not pollute
 * negative assertions.
 */
export async function lastReply(page: Page, prompt: string): Promise<string> {
  return page.evaluate((p) => {
    const text = document.body.innerText;
    const needle = p.slice(-60); // distinctive suffix; robust to leading whitespace
    const idx = text.lastIndexOf(needle);
    return idx === -1 ? '' : text.slice(idx + needle.length);
  }, prompt);
}

/**
 * Wait for the agent's reply to match `marker`, then wait for streaming to
 * finish (the "Working…" indicator disappears). Returns the reply text.
 */
export async function awaitReply(
  page: Page,
  prompt: string,
  marker: RegExp,
  timeoutMs = 90_000,
): Promise<string> {
  let reply = '';
  await expect
    .poll(
      async () => {
        reply = await lastReply(page, prompt);
        return reply;
      },
      { timeout: timeoutMs, intervals: [1500, 2500, 5000] },
    )
    .toMatch(marker);
  await settle(page);
  reply = await lastReply(page, prompt); // re-read: streaming completed
  return reply;
}

/**
 * Wait until the reply contains EVERY needle. Use for multi-part facts
 * rendered by the adaptive UI, which streams cards incrementally
 * ("Updating the page…" intermediate states).
 */
export async function awaitReplyAll(
  page: Page,
  prompt: string,
  needles: string[],
  timeoutMs = 90_000,
): Promise<string> {
  let reply = '';
  await expect
    .poll(
      async () => {
        reply = await lastReply(page, prompt);
        return needles.every((n) => reply.includes(n));
      },
      { timeout: timeoutMs, intervals: [1500, 2500, 5000] },
    )
    .toBe(true);
  await settle(page);
  reply = await lastReply(page, prompt); // re-read: streaming completed
  return reply;
}

/** Wait for transient streaming indicators to disappear (soft). */
async function settle(page: Page): Promise<void> {
  for (const indicator of ['Working', 'Updating the page']) {
    await expect(page.getByText(indicator, { exact: false }))
      .toHaveCount(0, { timeout: 30_000 })
      .catch(() => {
        /* streaming may already be complete; the marker assertion is the gate */
      });
  }
}
