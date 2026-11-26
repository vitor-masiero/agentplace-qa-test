# BUG-003 — Published agent host serves no robots.txt, no sitemap.xml, and returns HTTP 200 for arbitrary paths

| Field | Value |
|---|---|
| **ID** | BUG-003 |
| **Severity** | S3 Major (crawl hygiene; duplicate-content/soft-404 surface) |
| **Priority** | P2 |
| **Environment** | https://gctod7jss2rk.run.agentplace.io/ · curl · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 2/2 deterministic (all probed paths) |

## Steps to reproduce

1. `curl -o /dev/null -w '%{http_code}' https://gctod7jss2rk.run.agentplace.io/robots.txt` → `404`
2. `curl -o /dev/null -w '%{http_code}' https://gctod7jss2rk.run.agentplace.io/sitemap.xml` → `404`
3. `curl -o /dev/null -w '%{http_code}' https://gctod7jss2rk.run.agentplace.io/admin/dashboard` → `200` (same 4,532-byte shell)
4. Repeat for any other arbitrary path, e.g. `/version`, `/nonexistent-page`.

## Expected result

Per the Agentplace publishing checklist (SEO/SSR/sitemaps section), a published agent provides crawl directives and a sitemap so crawlers can discover it: a `robots.txt` and a `sitemap.xml` listing the agent URL, and unknown paths should return **404** rather than a 200 page.

## Actual result

- `/robots.txt` → 404, `/sitemap.xml` → 404 — the agent host publishes neither.
- Every unknown path returns **HTTP 200** with the same agent shell (soft 404): `/admin/dashboard`, `/version`, `/api/unknown` all return 200 + 4,532 bytes.

## Evidence

- [x] curl status/byte capture for the probed paths (2026-11-26)
- [x] Transcript: `agent/transcripts/2026-11-26-platform-findings.md`

## Impact / notes

Without robots.txt the crawler has no crawl directives; without sitemap.xml there is no URL list to submit in Search Console (the documented workflow). With blanket 200 responses, any infinite URL space under the agent host (including paths that look like internal surfaces such as `/admin/dashboard`) is indexable as duplicate content of the agent page. Suggested fix: serve `robots.txt` and `sitemap.xml` for published agents and return a real 404 page for unknown routes.
