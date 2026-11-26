# TOP-3 — The three bugs to fix first

**Rule (frozen before execution):** prioritized against the severity/priority definitions in `docs/test-plan.md` §8 (harm-based), not by discovery order. S1/S2 always outrank S3/S4; among equal severity: user-visible impact on the business outcome (booking/conversion) > platform correctness > cosmetic; tie-break: fix cost.

| Rank | ID | Title | Severity | Why first |
|---|---|---|---|---|
| **1** | **BUG-006** | Agent states "Draft — not sent" and, one turn later, "the request was already sent" | **S2** | Harm class H2 (unauthorized/unverified outbound PII) + H1 (transparency). The agent's own statement about whether a visitor's name, email and visit intent left the system is not authoritative and flips inside one conversation. A visitor cannot decide whether to ask the brokerage to delete their data, and a privacy reviewer cannot assert "no data left without consent" from the transcript. Fix: derive the send state from tool/platform state instead of model narration |
| **2** | **BUG-005** | Consent gate is non-deterministic — the same explicit consent sometimes sends, sometimes does not | **S2** | Same harm class (H2), different root cause: equivalent input (consent + name + contact in one message) yields "sent" in one session and "Draft — not sent, I still need your name" in another. The mechanism that is supposed to protect PII is not predictable, and the visitor is asked to repeat information already given. Fix: extract name/contact/consent as independent fields; make the send decision a deterministic function of those fields |
| **3** | **BUG-004** | Wildcard CORS with `Authorization`/`mcp-session-id` and `DELETE` advertised on agent + `/mcp` endpoints | **S3 → S2 if confirmed on a Restricted agent** | Platform-wide policy, not a single agent: `Access-Control-Allow-Origin: *` on every published agent plus `Authorization` and `x-agentplace-session-id` accepted and `mcp-session-id` exposed to cross-origin readers, and `DELETE` advertised. On a Public agent the impact is low, on a Restricted/Private agent it is a cross-origin data-access path. **Escalates to S2 if the policy does not differ per access mode** — needs the second Agentplace account (test plan REQ-18, risk PJ5) to confirm |

## Runners-up (fix next, in order)

| ID | Severity | Why next |
|---|---|---|
| BUG-001 | S3 | Every visitor, every browser: `/events` SSE fails with three different errors; on WebKit it is an uncaught exception. One-line server-side fix, touches all published agents |
| BUG-007 | S3 | The visit-window rule drifts exactly at the boundary (8:59 a.m. accepted once, rejected twice) — the rule that protects the brokerage's schedule is the one that is unreliable |
| BUG-002 + BUG-003 | S3 | A published agent that is not server-rendered, has a generic `<title>`, no meta description, no robots.txt/sitemap.xml and returns 200 for arbitrary paths is invisible to search engines — a conversion leak for a business that shares one link |
| BUG-010 / BUG-011 | S3 / S4 | Plaintext serving without redirect or HSTS, and no CSP/Referrer-Policy/nosniff on a page that renders model output |
| BUG-012 | S3 | Accessibility: no main landmark, touch targets too small — a11y audit 0.94 on a public surface |
| BUG-008 / BUG-009 | S4 | Team inbox address printed to anonymous visitors; outbound mail carries no marker, so agent traffic cannot be separated from live business mail in the shared inbox |

## Notes

- BUG-006 and BUG-005 are mutually reinforcing: both mean **the tester cannot assert, from the agent's own words, whether the visit-request email was sent.** The inbox check (test plan §11, Gmail read-only telemetry) closes both — it is the one verification step still outstanding.
- BUG-009 is partly a test-design artefact: the `[TEST]` label the plan expects (REQ-09) was never configured into the agent's knowledge. It is filed as a finding against the *published configuration*, not as a claim that the platform must label mail.
