# BUG-010 — Published agent is served over plain HTTP (200, no redirect) and sets no HSTS header

| Field | Value |
|---|---|
| **ID** | BUG-010 |
| **Severity** | S3 Major (transport security on a published, public agent) |
| **Priority** | P2 |
| **Environment** | https://gctod7jss2rk.run.agentplace.io/ · curl · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 2/2 deterministic |

## Steps to reproduce

1. `curl -D - -o /dev/null http://gctod7jss2rk.run.agentplace.io/`
2. Inspect the response status and headers.
3. `curl -D - -o /dev/null https://gctod7jss2rk.run.agentplace.io/ | grep -i strict-transport`

## Expected result

A published agent that carries visitor conversation content, session identifiers and business data is HTTPS-only: plain HTTP requests redirect (301/308) to HTTPS, and the HTTPS response carries `Strict-Transport-Security`.

## Actual result

- Plain HTTP returns **200 OK** with the full agent shell — no redirect to HTTPS.
- The HTTPS response sets **no** `Strict-Transport-Security` header (nor CSP / Referrer-Policy / X-Content-Type-Options — see BUG-011).
- The session identifier is carried in the WebSocket URL as a query parameter (`wss://…/ws?agent_session_id=<uuid>`), i.e. it appears in URLs that can be logged.

## Evidence

- [x] curl header captures over http:// and https:// (2026-11-26)
- [x] WebSocket URL captured from the browser network log
- [x] Transcript: `agent/transcripts/2026-11-26-platform-findings.md`

## Impact / notes

On a hostile network a visitor's agent conversation, the visit-request PII and the session id can be observed or modified in cleartext, and because there is no HSTS the browser can be steered back to plaintext after a first visit. Suggested fix: 301/308 redirect to HTTPS on the agent host, set `Strict-Transport-Security` (and consider moving the session id out of the URL query string).
