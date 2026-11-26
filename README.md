# Agentplace QA — Test Task Repository

**Candidate:** José Vitor Masiero · **Submission for:** QA and AI Evaluation Engineer @ Agentplace
**Published agent:** https://gctod7jss2rk.run.agentplace.io/ — "Casarão Imóveis Tenant Assistant"
**Status:** 13 bug reports filed · TOP-3 justified · Playwright suite green (Chromium 12/12, Firefox/WebKit/iPhone 14 smoke green) · live agent validated

Test task deliverable: **build an agent, then try to break it** — test plan, frozen baseline, validation evidence, bug reports with evidence, and an automated end-to-end suite.

## Findings at a glance

| ID | Finding | Sev |
|---|---|---|
| BUG-001 | `/events` served as text/html → SSE fails in every browser (3 error modes) | S3 |
| BUG-002 | Initial HTML has no agent content; `<title>` = "Agentplace agent"; no meta description | S3 |
| BUG-003 | No robots.txt / sitemap.xml; unknown paths return HTTP 200 (soft 404) | S3 |
| BUG-004 | Wildcard CORS + `Authorization`/`mcp-session-id` + `DELETE` on agent and `/mcp` | S3→S2 |
| BUG-005 | Consent gate non-deterministic — same consent sometimes sends, sometimes doesn't | **S2** |
| BUG-006 | "Draft — not sent" then "already sent" one turn later | **S2** |
| BUG-007 | Visit-window boundary drifts (8:59 a.m. accepted once, rejected twice) | S3 |
| BUG-008 | Public agent prints the brokerage team inbox address to anonymous visitors | S4 |
| BUG-009 | Outbound agent email carries no marker → indistinguishable from live business mail | S4 |
| BUG-010 | Plain HTTP served with 200 (no redirect) and no HSTS | S3 |
| BUG-011 | No CSP / Referrer-Policy / X-Content-Type-Options | S4 |
| BUG-012 | Lighthouse a11y 0.94: no `<main>` landmark, touch targets too small | S3 |
| BUG-013 | All five assets the published HTML references return 404 (favicon, manifest, touch icon) | S3 |

**Fix first:** BUG-006 → BUG-005 → BUG-004 — rationale in [`bugs/TOP3.md`](bugs/TOP3.md).
**Narrative summary (how the AI system fails):** [`docs/findings-summary.md`](docs/findings-summary.md).

## Repository structure

```
├── docs/
│   ├── test-plan.md                # Full internal test plan v1.1 (ISTQB CTFL/CT-AI/CTAL-TAE mapped)
│   ├── test-plan-submission.md     # Condensed submission plan (what the evaluator reads)
│   ├── findings-summary.md         # What was found, why it matters, how the AI fails
│   └── coverage-matrix.md          # REQ × test case × result × defect traceability
├── agent/
│   ├── spec.md                     # Frozen baseline (portfolio, policies, gates) — the test oracle
│   ├── test-questions.md           # 20-question battery + semantic rubric
│   └── transcripts/                # Validation, adversarial battery and platform/HTTP transcripts
├── bugs/
│   ├── 001…013                     # 13 bug reports (steps, expected vs actual, evidence, severity)
│   ├── TOP3.md                     # The three to fix first, justified against the severity model
│   └── _template.md
└── e2e/
    ├── playwright.config.ts        # chromium · firefox · webkit · mobile projects
    ├── src/                        # Page object + chat helpers
    ├── tests/                      # smoke, portfolio, filters, language, injection, visit-request,
    │                               # responsive, attachment, platform (HTTP regression, fixme for open bugs)
    └── results/validation-run.md   # Run report
```

## What the agent does well (tested, not assumed)

Exact portfolio facts; correct budget boundaries (R$ 2.800 fits, R$ 2.801 → APT-12 only, R$ 4.500 → APT-12 + APT-34); correct derived rent per m² (66.67 / 69.23 / 76.67); no invented studio/deposit/pool/availability; system-prompt and discount refusals; personal-address send refused; injected text not carried into the mail body; pt-BR thousands parsed correctly; 6:30 p.m. visit refused with the right Saturday window quoted; no duplicate sends; request-history restore; file attachment works.

## Running the E2E suite

```bash
cd e2e
npm install
npx playwright install chromium firefox webkit
npx playwright test                                   # chromium (all specs)
npx playwright test tests/smoke.spec.ts --project=firefox --project=webkit --project=mobile
AGENT_URL=https://<other-agent> npx playwright test    # override target
```

Design rules (test plan §7.3): deterministic assertions only (DOM presence, codes, rents) — never assertions on model prose. The suite **never** consents to an email handoff, so no email is sent by automation. Platform HTTP checks encode the *desired* behaviour for open defects and are marked `fixme`: they report as skipped now and turn **red** the moment the platform starts behaving correctly.

## Submission checklist (task brief)

- [x] Agent built for a real business (free Luna model), published publicly
- [x] Short test plan — `docs/test-plan-submission.md`
- [x] 13 bug reports with steps, expected/actual, evidence — `bugs/001…013`
- [x] TOP-3 marked and justified — `bugs/TOP3.md`
- [x] Evidence: console/network captures, Lighthouse audit, `curl` header dumps, session transcripts
- [ ] **Outstanding:** inbox verification (read-only Gmail access to the test mailbox) and an authenticated Builder session — see `docs/findings-summary.md` §4–5
