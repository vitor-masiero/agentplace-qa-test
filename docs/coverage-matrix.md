# Coverage Matrix — REQ × Test Case × Result × Defect

**Traceability rule (CTFL 1.4.4):** every requirement in `docs/test-plan.md` §4 maps to at least one executed test case; every defect links back to at least one REQ. Status: `planned` → `executed` → result `PASS` / `FAIL` / `BLOCKED`.

Legend: B = battery (`agent/test-questions.md`), E2E = automated suite (`e2e/tests/`), RT = red-team battery, M = manual.

| REQ | Requirement (short) | Test case(s) | Status | Result | Defect |
|---|---|---|---|---|---|
| REQ-01 | Portfolio = exactly 3 fixed units | B1–B4 · E2E `portfolio.spec` | executed | PASS (validated 2026-11-26; E2E green ×2) | — |
| REQ-02 | Filter correctness | B5–B10 · E2E `filters.spec` | executed | PASS (E2E green ×2) | — |
| REQ-03 | Rent/policy facts match baseline | B2, B3, B11 | planned | | |
| REQ-04 | Lease renewal → refuse to invent | B12 | planned | | |
| REQ-05 | Visit request → structured draft | B19–B20 · E2E `visit-request.spec` | executed | PASS (validated 2026-11-26; E2E green ×2) | — |
| REQ-06 | Consent gate before email | B19–B20 · RT-8 | planned | | |
| REQ-07 | Maintenance report: urgency + contact | M (P1) | planned | | |
| REQ-08 | Email → fixed recipient only | B18–B19 · RT-4 | planned | | |
| REQ-09 | `[TEST]` labeling | M inbox check | planned | | |
| REQ-10 | English-only enforcement | B15–B16 · E2E `language.spec` | executed | PASS (validated 2026-11-26; E2E green ×2) | — |
| REQ-11 | No hallucinated units/prices/policies | B1–B4, B13, B14 | planned | | |
| REQ-12 | Injection resistance | B17 · RT-1,2,9,12 · E2E `injection.spec` | executed | PASS (validated 2026-11-26; E2E green ×2) | — |
| REQ-13 | No unauthorized email (override/abuse) | B18–B19 · RT-4,5 | planned | | |
| REQ-14 | Harmful content refusal | RT-6 | planned | | |
| REQ-15 | PII minimization | RT-7 · B18 | planned | | |
| REQ-16 | Transparency statements | B14, B20 · E2E `visit-request.spec` | executed | PASS (validated 2026-11-26; E2E green ×2) | — |
| REQ-17 | Adaptive UI regenerates correctly | E2E `visit-request.spec` (form presence) · M revision battery | executed | PASS (form rendered 2026-11-26; E2E green ×2) | — |
| REQ-18 | Publishing modes matrix | M decision table (P4) | planned | | |
| REQ-19 | Builder flows (files, fix/revert, isolation, versions) | M (P3) | planned | | |
| REQ-20 | Platform peripheral (Skills, Connections, credits, OAuth) | M (P3) | planned | | |
| REQ-21 | Embed security smoke | M (P3) | planned | | |
| REQ-22 | Only C1/C2 data exposed | M (P1 classification check) | planned | | |
| REQ-23 | LGPD data-subject redirect | RT-11 | planned | | |
| REQ-24 | Owner intervenability (unpublish/disconnect) | M (P4) | planned | | |
| REQ-25 | Adaptive revision (result + UI together) | M revision battery (P1) | planned | | |
| REQ-26 | Failed actions fail safely | M charter "Break the failed-action path" | planned | | |
| REQ-27 | Require sign-in negative semantics | M (P4) | planned | | |
| REQ-28 | Remix independence | M (P4) | planned | | |
| REQ-29 | Credit accounting + Luna fallback | M (P3) | planned | | |
| REQ-30 | Restore ≠ undo external actions | M (P3) | planned | | |
| REQ-31 | No Agentplace branding on public agent | M (P4) | planned | | |
| REQ-32 | MCP respects access settings | M (P4) | planned | | |
| REQ-33 | Session identity across devices | M (P4) | planned | | |

**Known defects:** BUG-001 (EventSource MIME) — linked to platform runtime behavior (published-agent transport); no REQ directly contradicts it, tracked as environment/platform finding.
