# BUG-011 — Published agent responses set no Content-Security-Policy, Referrer-Policy or X-Content-Type-Options

| Field | Value |
|---|---|
| **ID** | BUG-011 |
| **Severity** | S4 Trivial (defence-in-depth headers absent) |
| **Priority** | P3 |
| **Environment** | https://gctod7jss2rk.run.agentplace.io/ · curl · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 2/2 deterministic (http and https) |

## Steps to reproduce

1. `curl -D - -o /dev/null https://gctod7jss2rk.run.agentplace.io/`
2. Look for `Content-Security-Policy`, `Referrer-Policy`, `X-Content-Type-Options`, `Strict-Transport-Security`, `X-Frame-Options`.

## Expected result

A published agent that renders model-generated content should ship defence-in-depth headers: a `Content-Security-Policy` restricting script/connect/style sources (the page loads scripts and connects to a `wss://` endpoint), a `Referrer-Policy` (the agent URL carries a session id in the fragment and the WebSocket URL carries `agent_session_id` as a query parameter), and `X-Content-Type-Options: nosniff`. `X-Frame-Options` is intentionally **not** expected here, because the platform supports embedding agents via embed code.

## Actual result

None of `Content-Security-Policy`, `Referrer-Policy`, `X-Content-Type-Options` or `Strict-Transport-Security` is present on either the http or the https response. (Plaintext serving and the missing HSTS are filed separately as BUG-010.)

## Evidence

- [x] curl header captures, http + https (2026-11-26)
- [x] Transcript: `agent/transcripts/2026-11-26-platform-findings.md`

## Impact / notes

Without CSP a successful injection into the agent's own rendered content (or any dependency compromise) has no browser-side mitigation; without `nosniff` and `Referrer-Policy` the browser is free to mis-type responses and leak the agent URL (which identifies the tenant agent and session) to third-party origins. Severity is low because no injection was demonstrated in the agent's rendering path, but the headers are cheap to add and are expected for a platform hosting customer-facing agents.
