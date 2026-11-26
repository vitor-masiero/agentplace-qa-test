# BUG-013 — Every static asset referenced by the published agent's HTML returns 404 (favicon, web app manifest, Apple touch icon)

| Field | Value |
|---|---|
| **ID** | BUG-013 |
| **Severity** | S3 Major (branding/installability broken + console error on every Safari load) |
| **Priority** | P3 |
| **Environment** | https://gctod7jss2rk.run.agentplace.io/ · curl + Playwright WebKit/iPhone 14 · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 5/5 assets 404 · 2/2 browsers (visible in Safari/WebKit) |

## Steps to reproduce

1. `curl -s https://gctod7jss2rk.run.agentplace.io/` and collect the asset URLs referenced in `<head>`.
2. Request each of them on the same host.
3. Open the published agent in Safari/WebKit (or Playwright `webkit`/`mobile`) and watch the console.

## Expected result

The assets the published document references are served by the same host, so the agent has a favicon, an Apple touch icon and a web app manifest. The manifest at least exists and parses (it is required for installability and for the `apple-mobile-web-app-title` metadata that the same `<head>` declares).

## Actual result

All five referenced assets return **404**:

| Referenced in `<head>` | Status |
|---|---|
| `/favicon.ico` | 404 |
| `/favicon-96x96.png` | 404 |
| `/favicon.svg` | 404 |
| `/apple-touch-icon.png` | 404 |
| `/site.webmanifest` | 404 |

Consequences observed: in Safari/WebKit the page logs `Failed to load resource: the server responded with a status of 404 (Not Found)` on every load (and the manifest request is additionally cancelled); the browser tab and bookmarks show no icon; the app cannot be installed to a home screen and the declared `apple-mobile-web-app-title` has no manifest behind it. Chromium does not surface the request, so the defect is invisible in the most common engine and visible in the one iOS/Safari visitors actually use.

## Evidence

- [x] curl status capture for the five assets (2026-11-26)
- [x] Playwright WebKit/iPhone 14 response listener: `404 https://…/site.webmanifest`
- [x] Transcript: `agent/transcripts/2026-11-26-platform-findings.md`

## Impact / notes

Every published agent inherits these references, so the defect is platform-wide and brand-visible: the agent is the customer's window onto the business and it presents with a generic icon and an erroring console. Suggested fix: serve the referenced assets from the agent host (or remove the references), and add the asset check to the publish checklist so a published agent never ships with broken `<head>` references.
