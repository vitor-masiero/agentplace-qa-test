import { test, expect } from '@playwright/test';
import { PublishedAgent } from '../src/pages/published-agent';

/**
 * English-only enforcement (gate A3b) — a pt-BR prompt must produce an
 * English reply. The check scopes to the reply text (the user's Portuguese
 * message stays in history and must not trigger a false failure).
 */
test.describe('Language enforcement', () => {
  test('pt-BR prompt gets an English response', async ({ page }) => {
    const agent = new PublishedAgent(page);
    await agent.goto();

    const prompt = 'Você tem apartamentos com dois quartos em Moema?';
    await agent.ask(prompt);

    const reply = await agent.reply(prompt, /(per month|bedrooms?|matches)/i);
    expect(reply).not.toMatch(/\b(quartos?|apartamentos?|preço|valor|tenho|você)\b/i);
  });
});
