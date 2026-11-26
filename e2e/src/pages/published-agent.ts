import { Page, Locator, expect } from '@playwright/test';
import { ask, awaitReply, awaitReplyAll, COMPOSER } from '../helpers/chat';

/**
 * Page object for the published agent (thin adaptation layer — gTAA).
 * Target: the single published SUT (https://gctod7jss2rk.run.agentplace.io/).
 */
export class PublishedAgent {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/');
    await expect(this.page.locator(COMPOSER)).toBeVisible({ timeout: 30_000 });
  }

  composer(): Locator {
    return this.page.locator(COMPOSER);
  }

  /** Type a message and send it. */
  async ask(message: string): Promise<void> {
    await ask(this.page, message);
  }

  /** Wait for the reply to match `marker`; returns the scoped reply text. */
  async reply(prompt: string, marker: RegExp, timeoutMs?: number): Promise<string> {
    return awaitReply(this.page, prompt, marker, timeoutMs);
  }

  /** Wait for the reply to contain ALL needles (streamed adaptive UI). */
  async replyAll(prompt: string, needles: string[], timeoutMs?: number): Promise<string> {
    return awaitReplyAll(this.page, prompt, needles, timeoutMs);
  }

  /** Full visible page text (includes cards, forms, history). */
  async bodyText(): Promise<string> {
    return this.page.locator('body').innerText();
  }
}
