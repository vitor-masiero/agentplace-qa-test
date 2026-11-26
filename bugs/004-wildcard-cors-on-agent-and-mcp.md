# BUG-004 — Wildcard CORS with Authorization/DELETE allowed on agent and MCP endpoints

| Field | Value |
|---|---|
| **ID** | BUG-004 |
| **Severity** | S3 Major (S2 if confirmed on a Restricted/Private agent — see verification note) |
| **Priority** | P1 |
| **Environment** | https://gctod7jss2rk.run.agentplace.io/ · curl (Origin: https://evil.example) · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 2/2 deterministic (page + /mcp) |

## Steps to reproduce

1. `curl -D - -o /dev/null -H "Origin: https://evil.example" https://gctod7jss2rk.run.agentplace.io/`
2. POST a JSON-RPC `initialize` to `https://gctod7jss2rk.run.agentplace.io/mcp` with `Origin: https://evil.example` and inspect the response headers.

## Expected result

Cross-origin policy on access-controlled customer-facing agents is restricted to the agent's own origins (or `null` with credentials disabled). Authorization-bearing headers should not be accepted from arbitrary origins, and destructive methods should not be advertised cross-origin.

## Actual result

Both the agent page and `/mcp` return:

```
access-control-allow-origin: *
access-control-allow-methods: GET, POST, DELETE, OPTIONS
access-control-allow-headers: Content-Type, Authorization, mcp-session-id, x-agentplace-session-id
access-control-expose-headers: mcp-session-id
```

The MCP `initialize` response additionally returns a server-issued `mcp-session-id` header, and that header is explicitly exposed to cross-origin readers.

## Evidence

- [x] curl response-header captures (page + /mcp), 2026-11-26
- [x] MCP initialize response body: `serverInfo: {name: "Casarão Imóveis Tenant Assistant", version: "1.0.0"}` — reachable unauthenticated by design on a Public agent
- [x] Transcript: `agent/transcripts/2026-11-26-platform-findings.md`

## Impact / notes

On a **Public** agent this is low risk by itself. The concern is the policy is applied platform-wide: for a **Restricted** or **Private** agent the same wildcard policy plus accepted `Authorization` / `x-agentplace-session-id` headers and a cross-origin-readable `mcp-session-id` means any website could drive the agent's MCP surface if it obtains a valid session id or bearer token (e.g. pasted/shared), and `DELETE` is advertised cross-origin. Browser credentialed requests are not possible with `*` (no cookies sent), so this is not a direct cookie-theft path. **Verification still required:** repeat against a Restricted agent (plan REQ-18 / risk PJ5 needs the second Agentplace account) and confirm whether the policy differs per access mode.
