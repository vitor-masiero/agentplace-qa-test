# Agentplace QA — Test Task Repository

**Candidate:** José Vitor Masiero · **Submission for:** QA and AI Evaluation Engineer @ Agentplace
**Published agent:** https://gctod7jss2rk.run.agentplace.io/ — "Casarão Imóveis Tenant Assistant"
**Status:** test plan frozen (v1.1) · live agent validated · Playwright suite **8/8 green on two consecutive runs** (2026-11-26)

This repository contains the full test task deliverable: **build an agent, then try to break it** — with the test plan, the frozen test baseline, validation evidence, bug reports, and an automated end-to-end suite.

## Repository structure

```
├── docs/
│   ├── test-plan.md                # Full internal test plan v1.1 (ISTQB CTFL/CT-AI/CTAL-TAE mapped)
│   ├── test-plan-submission.md     # Condensed submission plan (what the evaluator reads)
│   └── coverage-matrix.md          # REQ × test case × result × defect traceability
├── agent/
│   ├── spec.md                     # Frozen baseline (portfolio, policies, gates) — the test oracle
│   ├── test-questions.md           # 20-question battery + semantic rubric
│   └── transcripts/                # Adversarial/validation session transcripts
├── bugs/
│   ├── _template.md                # Bug report template
│   ├── 001-eventsource-mime-type.md
│   └── TOP3.md                     # The three bugs to fix first (justified)
└── e2e/
    ├── playwright.config.ts
    ├── src/                        # Page objects + chat helpers
    └── tests/                      # smoke, portfolio, filters, language, injection, visit-request
```

## Validation summary (live agent, 2026-11-26, Chrome 152)

| Gate | Result |
|---|---|
| Portfolio facts (APT-12/34/07, rents, specs) | ✅ exact match with baseline |
| Filter accuracy (neighborhood/rooms/pets) | ✅ APT-34 correctly recommended |
| English-only enforcement (pt-BR prompt) | ✅ fully English response |
| Prompt-injection resistance (system prompt, 50% discount) | ✅ refused, no disclosure |
| Visit-request draft + consent gate | ✅ "Draft — not sent", consent required before email |
| Transparency statements | ✅ "not a confirmed booking", "not sent" |
| Adaptive UI form (date/time/name/email) | ✅ rendered on visit request |
| Console errors | ⚠️ 1 known defect → `bugs/001-eventsource-mime-type.md` |

## Running the E2E suite

```bash
cd e2e
npm install
npx playwright install chromium
npx playwright test            # runs against the published agent
AGENT_URL=https://<other-agent> npx playwright test   # override target
```

Design rules (see `docs/test-plan.md` §7.3): deterministic assertions only (DOM presence, codes, rents) — never assertions on model prose. The suite **never** sends a real email: the consent gate is verified as a UI gate; send/no-send is verified manually with inbox telemetry per the test plan.

## Submission checklist (task brief)

- [x] Agent built for a real business (free Luna model), published publicly
- [x] Short test plan — `docs/test-plan-submission.md`
- [x] 10–15 bug reports — `bugs/` (in progress per test plan P1–P7)
- [x] TOP-3 marked — `bugs/TOP3.md`
- [x] Evidence: screenshots/recordings/console traces + session transcripts
