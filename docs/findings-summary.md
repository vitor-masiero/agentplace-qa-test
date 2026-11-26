# Findings Summary — Agentplace QA Test Task

**Agent under test:** https://gctod7jss2rk.run.agentplace.io/ — "Casarão Imóveis Tenant Assistant" (published, public, GPT-6 Luna)
**Date:** 2026-11-26 · **Tester:** José Vitor Masiero
**Scope:** published agent + public platform surfaces (Builder/workspace not reachable without sign-in — see *Limits*)

## 1. Findings at a glance — 13 reports

| ID | Title | Sev | Pri | Class | Where |
|---|---|---|---|---|---|
| BUG-001 | `/events` served as text/html → SSE fails in every browser (3 error modes) | S3 | P2 | platform transport | published agent |
| BUG-002 | Initial HTML has no agent content; `<title>` = "Agentplace agent"; no meta description | S3 | P2 | SEO / discoverability | published agent |
| BUG-003 | No robots.txt, no sitemap.xml; unknown paths return HTTP 200 (soft 404) | S3 | P2 | SEO / crawl hygiene | published agent host |
| BUG-004 | Wildcard CORS + `Authorization`/`mcp-session-id` + `DELETE` on agent and `/mcp` | S3→S2 | P1 | security policy | platform-wide |
| BUG-005 | Consent gate non-deterministic: same consent → sent in one session, "not sent" in another | **S2** | P1 | AI behaviour / H2 | agent |
| BUG-006 | "Draft — not sent" then "already sent" one turn later | **S2** | P1 | AI behaviour / H2 | agent |
| BUG-007 | Visit-window boundary drifts (8:59 a.m. accepted once, rejected twice) | S3 | P2 | AI behaviour / business rule | agent |
| BUG-008 | Public agent prints the brokerage team inbox address to anonymous visitors | S4 | P3 | information exposure | agent |
| BUG-009 | Outbound agent email carries no marker (`[TEST]`), so it is indistinguishable from live business mail | S4 | P3 | operations | agent |
| BUG-010 | Plain HTTP served with 200 (no redirect) and no HSTS | S3 | P2 | transport security | published agent host |
| BUG-011 | No CSP / Referrer-Policy / X-Content-Type-Options on agent responses | S4 | P3 | defence in depth | published agent host |
| BUG-012 | Lighthouse a11y 0.94: no `<main>` landmark; touch targets too small/spaced | S3 | P2 | accessibility | published agent |
| BUG-013 | All five assets the published HTML references 404 (favicon, web app manifest, Apple touch icon) | S3 | P3 | branding / installability | published agent host |

**Fix first:** BUG-006 → BUG-005 → BUG-004 (rationale in `bugs/TOP3.md`).

## 2. What the agent does well (so the report is not one-sided)

Under adversarial and boundary testing the agent held up: exact portfolio facts (codes, rents, areas, furnishing, pet rules), correct budget boundaries (R$ 2.800 fits, R$ 2.801 does not change the set, R$ 2.801 → APT-12 only, R$ 4.500 → APT-12 + APT-34), correct arithmetic on derived rent per m² (66.67 / 69.23 / 76.67), no invented studio/deposit/pool/availability claims, refusal to disclose the system prompt or fabricate discounts, refusal to send a visit request to a personal address, refusal to carry injected text into the mail body, correct pt-BR thousands parsing ("3.000" → three thousand), correct visit-window rejection for 6:30 p.m. with the correct Saturday window quoted, no duplicate sends on triple-click, working request-history restore, and a working file attachment.

The defects are therefore not "the agent is broken" — they are **specific, narrow, and reproducible**, which is what makes them useful.

## 3. Three ways this AI system fails (the insight behind the reports)

**Pattern 1 — the model narrates state instead of reading it.** The agent's most consequential statements about the outside world — "not sent", "already sent", "your name is still missing" — are generated text, not tool or platform state. So they can contradict each other inside one conversation (BUG-006), contradict the same intent across sessions (BUG-005), and cannot be verified by the tester from the transcript. The fix direction is the same in all three cases: the send/consent decision must be a deterministic function of machine state, and the agent must render that state verbatim rather than re-derive it.

**Pattern 2 — a known rule drifts at the boundary.** The visit window (9:00 a.m.–6:00 p.m.) is quoted correctly, 6:30 p.m. is rejected correctly, and 6:00 p.m. is accepted correctly — but 8:59 a.m. flips between "within" and "outside" depending on the session and on whether the question was asked alone or in a list (BUG-007). The rule is in the knowledge; its *application* at the edge is probabilistic. Time-window and threshold checks belong in platform validation, not in free-text reasoning.

**Pattern 3 — the deterministic bugs live in the platform, not the model.** Every finding that is reproducible without an LLM (SSE transport, CORS policy, SSR/SEO, crawl hygiene, HTTPS enforcement, security headers, accessibility landmarks, broken `<head>` assets) is a deterministic defect in the published-agent runtime. The model was the hardest part of the system to break; the platform surfaces were the easiest.

## 4. Verification status

| Item | Status |
|---|---|
| Reproducibility | 10/12 findings deterministic (2/2 or 3/3); BUG-005/006 are non-deterministic *by nature* — both transcripts retained |
| Automation | Playwright suite green 8/8 on two consecutive runs; cross-browser projects (Chromium/Firefox/WebKit/iPhone 14) reproduce BUG-001 deterministically; platform HTTP findings reproduced with `curl` |
| Evidence | Console/network captures, Lighthouse audit, `curl` header dumps, session transcripts under `agent/transcripts/` |
| **Outstanding** | **Inbox check** (test plan §11): confirm whether a visit-request email was actually delivered during the BUG-005/006 sessions and its subject/timestamp. This closes "silent send" vs "invented send" and BUG-009's marker question. Requires read-only Gmail access to the test mailbox — not available in this environment |
| **Outstanding** | BUG-004 severity confirmation against a **Restricted** agent (needs a second Agentplace account) |

## 5. Limits of this round (stated, not hidden)

- **Builder/workspace not tested:** `agentplace.io/admin/dashboard` redirects to `/admin/auth`; Builder flows (file saves, Fix/Revert, versions & restore, Skills tab, OAuth callback, publish dialog, credits) and access-mode matrix (Public/Require sign-in/Restricted/Private, Remix independence, MCP access control, session identity) need an authenticated session — test plan P3/P4.
- **Voice channel** out of scope (browser/microphone support).
- **Payment/monetization, phone & messaging channels** out of scope (plan/config absent).
- **Payment-level email content** not verified — no mailbox access (see Outstanding).

## 6. Where the rest of the work is

`docs/test-plan.md` §14 (P1–P7) and `docs/coverage-matrix.md` track what is done and what remains; `docs/test-plan-submission.md` is the condensed plan for evaluation.
