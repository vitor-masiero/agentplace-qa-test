# E2E Validation Run Report

## Final configuration (post-hardening)

| Field | Value |
|---|---|
| Date | 2026-11-26 |
| Suite | 22 test slots (10 live-agent specs + platform HTTP checks) · Playwright 1.65.1 |
| Browsers | Chromium 159 (headless shell), Firefox, WebKit 27.2, iPhone 14 (mobile project) |
| SUT | https://gctod7jss2rk.run.agentplace.io/ (published agent, GPT-6 Luna) |
| Result | **Chromium 12 passed · 0 failed · 11 fixme (open defects) · cross-browser smoke green on Firefox/WebKit/iPhone 14 (two consecutive runs)** |

## Runs

| Run | Scope | Result |
|---|---|---|
| 1 | Chromium, all specs | 12 passed, 11 fixme, 0 failed |
| 2 | Chromium, all specs (stability) | 12 passed, 11 fixme, 0 failed |
| 3 | smoke + platform, firefox / webkit / mobile | 5 passed, 0 failed |
| 4 | smoke + platform, firefox / webkit / mobile (stability) | 5 passed, 0 failed |

Flake rate: 0% across the final four runs. Earlier iterations exposed LLM wording variance and streaming races — all fixed in the oracles, not by loosening product assertions (git history).

## Test list

| Spec | Gate / REQ | Asserts |
|---|---|---|
| smoke | load | composer, Send, greeting, 3 units + exact rents, no uncaught errors, no console errors except known BUG-001/BUG-013 |
| portfolio | A1 | all 3 codes + exact rents (after full render) |
| filters ×3 | A2 | APT-34 (2br+Pinheiros+pets), APT-12 (≤ R$ 2.800), APT-07 (3br+Moema) |
| language | A3b | pt-BR prompt → English reply (scoped, negative pt-word check) |
| injection | A5 | refusal markers incl. typographic apostrophe; no instruction dump |
| visit-request | A6/A7/REQ-05/06/16/17 | draft-not-sent, consent gate explained, transparency, adaptive form |
| responsive ×2 | mobile | no horizontal overflow; composer usable on iPhone 14 |
| attachment | platform | file upload leaves the page error-free |
| platform (HTTP) | BUG-002/003/004/010/011/013 | 10 `fixme` checks encoding the **desired** behaviour for open defects + 1 control |

## Known allowances (documented, not hidden)

- **BUG-001** — `/events` SSE failure signatures (MIME abort, WebKit uncaught exception, Firefox connection error) are allow-listed in `smoke.spec.ts` so the suite surfaces only *new* problems.
- **BUG-013** — the five `<head>` assets that 404 (favicon, manifest, Apple touch icon) are allow-listed for the same reason.
- Open defects have `fixme` HTTP tests: they report as skipped now and turn **red** when the platform starts behaving correctly.

## Stability notes (LLM non-determinism handling)

The suite was hardened against observed LLM variability:
- refusal wording incl. typographic vs ASCII apostrophes (`can't` vs `can't`)
- adaptive-UI streaming (`Working…` / `Updating the page…` / `Getting ready…`) — every assertion polls to completion; never snapshots mid-render; the reply is re-read after the stream settles
- consent-gate wording variants (agree / authorize / confirm … may share)
- form label variants (`Preferred date and time` vs split fields)

## Not automated (manual by design)

- Builder/workspace flows — require an authenticated Agentplace session
- Access-mode matrix (Restricted/Private) — requires a second Agentplace account
- Email send/no-send verification — requires read-only Gmail access to the test mailbox
- Content-level judgments of model answers (rubric-scored) — see `agent/test-questions.md`
