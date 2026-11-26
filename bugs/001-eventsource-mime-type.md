# BUG-001 — Published agent's `/events` endpoint is served as text/html: SSE transport fails in every browser (three different errors)

| Field | Value |
|---|---|
| **ID** | BUG-001 |
| **Severity** | S3 Major (realtime transport broken platform-wide; error noise; degraded delivery) |
| **Priority** | P2 |
| **Environment** | https://gctod7jss2rk.run.agentplace.io/ · Chrome 152 (Electron), Playwright Chromium 159 / Firefox / WebKit / iPhone 14 · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 3/3 browsers deterministic |

## Steps to reproduce

1. Open the published agent URL in any browser.
2. Watch the console (DevTools → Console, preserve log).

## Expected result

The realtime endpoint the client opens with `EventSource` is served with `Content-Type: text/event-stream` so the stream opens cleanly, on every supported browser.

## Actual result

The client opens `https://gctod7jss2rk.run.agentplace.io/events`, but that path is answered by the SPA fallback with the HTML shell (`Content-Type: text/html;charset=utf-8`, 4,532 bytes). Each browser reports it differently:

| Browser | Result |
|---|---|
| Chromium (152) / Playwright Chromium (159) | `EventSource's response has a MIME type ("text/html") that is not "text/event-stream". Aborting the connection.` |
| WebKit / iPhone 14 (mobile) | Same MIME error, **raised as an uncaught page exception** (not only a console message) |
| Firefox | `Firefox can't establish a connection to the server at https://gctod7jss2rk.run.agentplace.io/events.` (logged twice) |

Root cause: the agent host serves the SPA shell for every unmatched path (see BUG-003), and `/events` is one of them — the SSE route is not served as `text/event-stream` on published agents. The conversation still completes because the client falls back to the `wss://…/ws?agent_session_id=…` WebSocket.

## Evidence

- [x] Playwright cross-browser run (`e2e/` projects chromium/firefox/webkit/mobile) — reproduced in all three engines
- [x] curl: `GET /events` → `200 text/html;charset=utf-8` (4,532 b)
- [x] Browser network log: `EventSource` target `/events`; working fallback `wss://…/ws?agent_session_id=…`
- [x] Transcript: `agent/transcripts/2026-11-26-platform-findings.md`

## Impact / notes

Every published agent carries a failing realtime connection on every page load, and on WebKit/Safari the failure is an uncaught exception that can trip error handlers in the host page. The platform is also making a redundant request on every load. Suggested fix: serve `/events` as `text/event-stream` (SSE) for published agents, or stop opening the `EventSource` when the transport is WebSocket-based.
