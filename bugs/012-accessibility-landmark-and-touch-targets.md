# BUG-012 — Published agent fails accessibility audits: no main landmark, insufficient touch-target size/spacing

| Field | Value |
|---|---|
| **ID** | BUG-012 |
| **Severity** | S3 Major (accessibility of a public customer-facing surface) |
| **Priority** | P2 |
| **Environment** | Published agent, Lighthouse audit, Chrome 152 · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 2/2 deterministic (audit result reproduced) |

## Steps to reproduce

1. Open https://gctod7jss2rk.run.agentplace.io/ in Chrome.
2. Run a Lighthouse accessibility audit (or axe) on the published page.
3. Read the failing audits.

## Expected result

A published customer-facing agent meets the platform's own accessibility bar: a single main landmark so screen-reader users can jump to the primary content, and interactive targets sized/spaced so they can be hit reliably (including the mobile viewport, which is the primary surface for a visitor on a phone).

## Actual result

Lighthouse **accessibility score 0.94**, with two failing audits:

- `landmark-one-main` — *"Document does not have a main landmark."*
- `target-size` — *"Touch targets do not have sufficient size or spacing."*

## Evidence

- [x] Lighthouse audit JSON (2026-11-26): accessibility 0.94, best-practices 1.00, SEO 0.75 — full report archived with this submission
- [x] Transcript: `agent/transcripts/2026-11-26-platform-findings.md`

## Impact / notes

Assistive-technology users get no main content landmark and cannot reliably hit the small controls (the composer/send area and the portfolio cards are the main interactions). Combined with BUG-002 (no SSR and a generic title) the published page also scores 0.75 on SEO — the same document yields three audit failures that a single content/rendering change would address. Suggested fix: wrap the agent surface in a `<main>` landmark and increase the hit area/spacing of the interactive controls (including the mobile layout).
