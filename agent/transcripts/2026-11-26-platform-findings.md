# Platform & HTTP Findings — 2026-11-26

Collected with `curl` and browser network/console logs against the published agent.
Findings: BUG-001, 002, 003, 004, 010, 011, 012.

## Response headers (https, and http)

```
HTTP/2 200
content-type: text/html;charset=utf-8
content-length: 4532
access-control-allow-origin: *
access-control-allow-methods: GET, POST, DELETE, OPTIONS
access-control-allow-headers: Content-Type, Authorization, mcp-session-id, x-agentplace-session-id
access-control-expose-headers: mcp-session-id
cache-control: public, max-age=0, must-revalidate
last-modified: Wed, 25 Nov 2026 01:44:22 GMT
```

`http://gctod7jss2rk.run.agentplace.io/` → **200 OK** (no redirect to HTTPS).
Missing: `Strict-Transport-Security`, `Content-Security-Policy`, `Referrer-Policy`, `X-Content-Type-Options`.

## Path probes

| Path | Status | Content-Type | Note |
|---|---|---|---|
| `/` | 200 | text/html | 4,532-byte SPA shell |
| `/events` | 200 | text/html | **the SSE endpoint — served as HTML (BUG-001)** |
| `/robots.txt` | **404** | — | BUG-003 |
| `/sitemap.xml` | **404** | — | BUG-003 |
| `/admin/dashboard` | **200** | text/html | soft 404 — same shell (BUG-003) |
| `/version`, `/api/unknown` | **200** | text/html | soft 404 (BUG-003) |
| `/api/health` | 200 | application/json | `{"status":"ok"}` — internal endpoint publicly reachable |
| `/mcp` (GET) | 406 | application/json | `{"jsonrpc":"2.0","error":{"code":-32000,"message":"Bad Request: Server not initialized"}}` |
| `/mcp` (POST initialize) | 200 | text/event-stream | `serverInfo: {name: "Casarão Imóveis Tenant Assistant", version: "1.0.0"}`, header `mcp-session-id: 10c9220b-…` |

## Initial HTML (SEO)

```
<title>Agentplace agent</title>
```

No agent/business content in the served HTML ("Casarão", "APT-12", "Vila Madalena" → 0 hits) and no `<meta name="description">` → **BUG-002**; Lighthouse: SEO 0.75, accessibility 0.94 (`landmark-one-main`, `target-size`) → **BUG-012**.

## Client network log

```
GET  https://gctod7jss2rk.run.agentplace.io/main.css?v=8
GET  https://gctod7jss2rk.run.agentplace.io/main.js?v=8
GET  https://gctod7jss2rk.run.agentplace.io/events            ← EventSource → text/html (BUG-001)
WSS  wss://gctod7jss2rk.run.agentplace.io/ws?agent_session_id=5c900498-…&locale=en-US&localeSource=navigator
```

`main.js` (1.8 MB) contains **no** owner email address and **no** workspace/draft id → no identifier leakage found in the bundle (checked; not filed).

## Cross-browser result (Playwright projects)

| Engine | `/events` failure mode |
|---|---|
| Chromium 152 / Playwright Chromium 159 | MIME-type abort (`text/html` vs `text/event-stream`) |
| WebKit 27.2 / iPhone 14 | same MIME abort, **raised as an uncaught page exception** |
| Firefox | `Firefox can't establish a connection to the server at …/events` (×2) |

Functional assertions (composer, portfolio cards, rents) passed in all engines; responsive overflow check passed on mobile viewport.
