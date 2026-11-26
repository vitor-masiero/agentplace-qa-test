# BUG-002 — Published agent HTML contains no agent content and a generic <title>: page is not indexable

| Field | Value |
|---|---|
| **ID** | BUG-002 |
| **Severity** | S3 Major (discoverability / SEO — published agent invisible to search engines) |
| **Priority** | P2 |
| **Environment** | https://gctod7jss2rk.run.agentplace.io/ · curl + Lighthouse (Chrome 152) · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 2/2 deterministic |

## Steps to reproduce

1. `curl -s https://gctod7jss2rk.run.agentplace.io/`
2. Inspect the response body for agent/business content.
3. Inspect `<head>` for `<title>` and `<meta name="description">`.

## Expected result

Agentplace documents server-side rendering as the mechanism for published agents: *"Server-side rendering (SSR) sends page content in the initial HTML response"* and the publishing checklist includes reviewing the SSR implementation. A published agent for a real business should therefore return its business content and a descriptive title in the initial HTML, so that the page is indexable and the browser tab/serp entry identify the business.

## Actual result

- Initial HTML is a 4,532-byte SPA shell. It contains no agent content: no "Casarão", no "APT-12/34/07", no portfolio text, no business description.
- `<title>` is the generic platform string `Agentplace agent` — not the business or agent name.
- No `<meta name="description">` (confirmed independently by Lighthouse: SEO score 0.75, failing audit `meta-description`).

## Evidence

- [x] `curl` capture of the initial HTML (2026-11-26)
- [x] Lighthouse audit: SEO 0.75, failing audit `meta-description`
- [x] Transcript: `agent/transcripts/2026-11-26-platform-findings.md`

## Impact / notes

The agent is a published, publicly shared sales surface: with no SSR, no business content in the HTML and a generic title, search engines cannot index the agent's content and the shared link shows "Agentplace agent" in the browser tab, chat previews and messenger previews. For a business acquiring tenants through that link, this is a conversion leak, not only an SEO nit. Suggested fix: render the agent/business name, description and core public content server-side and set a matching `<title>`/`<meta description>`.
