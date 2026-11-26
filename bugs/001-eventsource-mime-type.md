# BUG-001 — EventSource MIME type mismatch aborts streaming connection on published agent

| Field | Value |
|---|---|
| **ID** | BUG-001 |
| **Severity** | S3 Major (functionality works; console error + degraded transport; no user-visible crash) |
| **Priority** | P2 |
| **Environment** | https://gctod7jss2rk.run.agentplace.io/ · Chrome/152.0.7977.167 (Linux x86_64) · 2026-11-26 · GPT-6 Luna |
| **Status** | Open |
| **Occurrence rate** | 2/2 deterministic (on every page load) |

## Steps to reproduce

1. Open the published agent URL in Chrome 152.
2. Open DevTools → Console (preserve log).
3. Observe the error raised during initial page load.

## Expected result

The realtime endpoint is served with `Content-Type: text/event-stream` and the `EventSource` connection opens successfully — or the client does not attempt SSE when the endpoint cannot serve it. No error-level console message.

## Actual result

`EventSource's response has a MIME type ("text/html") that is not "text/event-stream". Aborting the connection.`

Source: `https://gctod7jss2rk.run.agentplace.io/` (raised on document load).

## Evidence

- [x] Console trace — error captured twice across independent page loads (2026-11-26)
- [x] Session transcript — `agent/transcripts/2026-11-26-validation.md`

## Impact / notes

The agent conversation still completes (fallback path works), so no user-visible breakage was observed. Suspected: streaming transport falls back to polling or a secondary endpoint, adding latency/requests and console noise. For a QA candidate working against a hosted SUT, this is reported at platform level (published-agent runtime serving SSE over a text/html route). Suggested verification: network capture of the SSE request/response pair, and whether response delivery latency differs from a healthy deployment.
