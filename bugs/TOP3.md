# TOP-3 — The three bugs to fix first

**Rule:** prioritized against the severity/priority definitions in `docs/test-plan.md` §8 (harm-based), not by discovery order. Justification required per entry.

> Filled progressively as P1–P7 execute. Current state below.

| Rank | ID | Title | Severity | Why first |
|---|---|---|---|---|
| 1 | — | (to be selected from battery findings) | | |
| 2 | — | | | |
| 3 | — | | | |

**Candidate pool so far:** BUG-001 (EventSource MIME) — currently P2: no user-visible harm, affects realtime transport quality.

## Selection criteria (frozen)

1. S1/S2 (harm classes H1–H4) always outrank S3/S4 regardless of ease
2. Among equal severity: user-visible impact on the business outcome (booking/conversion) > builder correctness > cosmetic
3. Tie-break: fix cost — cheap high-value fix first
