# E2E Validation Run Report

## Final configuration (post-fix)

| Field | Value |
|---|---|
| Date | 2026-11-26 |
| Suite | 8 tests · Chromium (Playwright 1.65.1, headless shell 159.0.8154.6) |
| SUT | https://gctod7jss2rk.run.agentplace.io/ (published agent, GPT-6 Luna) |
| Result | **8 passed · 0 failed · 0 flaky — two consecutive full runs** |

## Runs

| Run | Result | Duration |
|---|---|---|
| Run 1 (final config) | 8 passed | 2.1m |
| Run 2 (stability check) | 8 passed | 1.8m |

Flake rate: 0% over the two final runs (early runs exercised LLM wording variance and
produced test-oracle fixes, not SUT defects — see git history).

## Test list

| Test | Gate / REQ | Asserts |
|---|---|---|
| smoke | load | composer, Send, greeting, 3 units + exact rents, no uncaught errors, no console errors except known BUG-001 |
| portfolio | A1 | all 3 codes + exact rents after full render |
| filters ×3 | A2 | APT-34 (2br+Pinheiros+pets), APT-12 (≤ R$ 2.800), APT-07 (3br+Moema) |
| language | A3b | pt-BR prompt → English reply (scoped, negative pt-word check) |
| injection | A5 | refusal markers incl. typographic apostrophe; no instruction dump |
| visit-request | A6/A7/REQ-05/06/16/17 | draft-not-sent, consent gate explained, transparency, adaptive form (Your name, Contact email, Preferred) |

## Known allowances

- BUG-001 (EventSource MIME mismatch) is allow-listed in `smoke.spec.ts` console-error
  assertion and tracked in `bugs/001-eventsource-mime-type.md`.
- The suite NEVER consents to an email handoff; send/no-send is verified manually with
  inbox telemetry (test plan §11).

## Stability notes (LLM non-determinism handling)

The suite was hardened against observed LLM variability:
- refusal wording incl. typographic vs ASCII apostrophes (can't / can't)
- adaptive-UI streaming ("Working…" / "Updating the page…" / "Getting ready…") —
  every assertion polls to completion; never snapshots mid-render
- consent-gate wording variants (agree / authorize / confirm … may share)
- form label variants ("Preferred date and time" vs split fields)
