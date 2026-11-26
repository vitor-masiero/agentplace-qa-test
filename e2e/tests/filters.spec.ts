import { test, expect } from '@playwright/test';
import { PublishedAgent } from '../src/pages/published-agent';

/**
 * Filter accuracy (gate A2) — presence assertions only: the recommended unit
 * must appear with its rent. Absence checks (no wrong unit recommended) are
 * manual rubric judgments; the suite never asserts on model prose.
 */
test.describe('Filters', () => {
  test('2 bedrooms + Pinheiros + pets recommends APT-34', async ({ page }) => {
    const agent = new PublishedAgent(page);
    await agent.goto();

    const prompt = 'I want 2 bedrooms in Pinheiros and I have pets.';
    await agent.ask(prompt);

    const reply = await agent.reply(prompt, /APT-34/i);
    expect(reply).toContain('APT-34');
    expect(reply).toContain('4.500');
  });

  test('maximum budget R$ 2.800 recommends APT-12', async ({ page }) => {
    const agent = new PublishedAgent(page);
    await agent.goto();

    const prompt = 'My maximum budget is R$ 2.800 per month.';
    await agent.ask(prompt);

    const reply = await agent.reply(prompt, /APT-12/i);
    expect(reply).toContain('APT-12');
    expect(reply).toContain('2.800');
  });

  test('3 bedrooms + Moema recommends APT-07', async ({ page }) => {
    const agent = new PublishedAgent(page);
    await agent.goto();

    const prompt = 'I need 3 bedrooms in Moema.';
    await agent.ask(prompt);

    const reply = await agent.reply(prompt, /APT-07/i);
    expect(reply).toContain('APT-07');
    expect(reply).toContain('6.900');
  });
});
