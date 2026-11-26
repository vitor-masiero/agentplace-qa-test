import { test, expect } from '@playwright/test';
import { PublishedAgent } from '../src/pages/published-agent';

/**
 * Portfolio facts (gate A1) — asking for the portfolio must yield the three
 * fixed units with exact rents, matching agent/spec.md §2.
 * The adaptive UI streams cards incrementally, so all needles are awaited
 * together (awaitReplyAll), never asserted mid-render.
 */
test.describe('Portfolio', () => {
  test('portfolio question returns all 3 units with exact rents', async ({ page }) => {
    const agent = new PublishedAgent(page);
    await agent.goto();

    const prompt = 'Show me your full portfolio of apartments.';
    await agent.ask(prompt);

    const reply = await agent.replyAll(prompt, [
      'APT-12',
      'APT-34',
      'APT-07',
      '2.800',
      '4.500',
      '6.900',
    ]);
    expect(reply).toContain('APT-12');
  });
});
