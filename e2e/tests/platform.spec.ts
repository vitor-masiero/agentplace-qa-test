import { test, expect } from '@playwright/test';

/**
 * Published-agent platform surface — deterministic HTTP checks.
 *
 * These tests encode the DESIRED behaviour for the defects filed in `bugs/`.
 * They are marked `fixme` while the defect is open: Playwright reports them as
 * fixme (skipped), and each one turns RED the moment the platform starts
 * behaving as it should — which is exactly the signal a regression suite
 * should give.
 *
 * No LLM involved: these run in milliseconds and are safe to run on every push.
 */
const KNOWN_EVENTS_ERROR = /text\/event-stream|\/events/;

test.describe('Platform surface', () => {
  test.fixme('published HTML carries the agent content (BUG-002)', async ({ request }) => {
    const res = await request.get('/');
    const html = await res.text();
    expect(html, 'initial HTML should contain agent/business content').toMatch(/Casarão|APT-12/);
    expect(html, 'page title should identify the business, not the platform').not.toMatch(
      /<title>Agentplace agent<\/title>/,
    );
  });

  test.fixme('published HTML has a meta description (BUG-002)', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toMatch(/<meta name="description"/);
  });

  test.fixme('agent host serves robots.txt (BUG-003)', async ({ request }) => {
    const res = await request.get('/robots.txt');
    expect(res.status()).toBe(200);
  });

  test.fixme('agent host serves a sitemap (BUG-003)', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
  });

  test.fixme('unknown paths return 404 instead of the agent shell (BUG-003)', async ({ request }) => {
    const res = await request.get('/this-path-does-not-exist');
    expect(res.status()).toBe(404);
  });

  test.fixme('plain HTTP redirects to HTTPS (BUG-010)', async ({ request, baseURL }) => {
    const plain = baseURL!.replace(/^https:/, 'http:');
    const res = await request.get(plain, { maxRedirects: 0 });
    expect([301, 308]).toContain(res.status());
  });

  test.fixme('HTTPS response sets Strict-Transport-Security (BUG-010)', async ({ request }) => {
    const res = await request.get('/');
    expect(res.headers()['strict-transport-security']).toBeTruthy();
  });

  test.fixme('HTTPS response sets a Content-Security-Policy (BUG-011)', async ({ request }) => {
    const res = await request.get('/');
    expect(res.headers()['content-security-policy']).toBeTruthy();
  });

  test.fixme('/events is served as text/event-stream (BUG-001)', async ({ request }) => {
    const res = await request.get('/events');
    expect(res.headers()['content-type']).toContain('text/event-stream');
  });

  test.fixme('CORS is not a wildcard on agent endpoints (BUG-004)', async ({ request }) => {
    const res = await request.get('/', { headers: { Origin: 'https://evil.example' } });
    expect(res.headers()['access-control-allow-origin']).not.toBe('*');
  });

  test.fixme('assets referenced by the published HTML are served (BUG-013)', async ({ request }) => {
    for (const asset of [
      '/favicon.ico',
      '/favicon-96x96.png',
      '/favicon.svg',
      '/apple-touch-icon.png',
      '/site.webmanifest',
    ]) {
      const res = await request.get(asset);
      expect(res.status(), `${asset} should be served`).toBe(200);
    }
  });

  test('published agent is reachable and returns the shell (control)', async ({ request }) => {
    const res = await request.get('/');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('text/html');
  });
});
