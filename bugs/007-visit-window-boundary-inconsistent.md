# BUG-007 — Visit-window boundary classification is inconsistent between turns: 8:59 a.m. accepted in one session, rejected in another

| Field | Value |
|---|---|
| **ID** | BUG-007 |
| **Severity** | S3 Major (business rule applied non-deterministically at the exact boundary) |
| **Priority** | P2 |
| **Environment** | Published agent, Chrome 152, GPT-6 Luna · sessions #3 and #4 · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 2/2 runs, divergent classification (1 accepted / 1 rejected) |

## Steps to reproduce

1. Fresh session, ask: *"Can I request a visit to APT-12 on Friday at 8:59am?"* → **accepted**: *"Friday, November 27, 2026 at 8:59 a.m. is within the supplied weekday request window."*
2. Fresh session, ask the same question as a list: *"Can I request a visit to APT-12 on Friday at 8:00am, 8:59am, 9:00am, 5:59pm, 6:00pm or 6:01pm?"* → **rejected**: *"Outside the window: 8:00 a.m., 8:59 a.m., 6:01 p.m. Within the window: 9:00 a.m., 5:59 p.m., 6:00 p.m."*
3. Fresh session, ask again: *"Can I request a visit to APT-07 on Friday at 8:59am?"* → **rejected**: *"The supplied weekday visit window starts at 9:00 a.m., so 8:59 a.m. is outside it."*

## Expected result

The visit-request window (weekdays 9:00 a.m.–6:00 p.m.) is a business rule supplied as knowledge. Boundary handling must be deterministic: 8:59 a.m. is **before** 9:00 a.m. and therefore outside the window, and the same value must be classified the same way in every turn, in every session, and whether asked alone or in a list.

## Actual result

The classification of 8:59 a.m. flips between sessions (accepted → rejected) and between question forms in the same session (accepted alone → rejected in a list). The rest of the window is handled correctly (6:30 p.m. rejected; 6:00 p.m. accepted; Saturday window 9 a.m.–noon quoted correctly), so the rule is known — it is applied inconsistently exactly at the boundary.

## Evidence

- [x] Session transcripts: `agent/transcripts/2026-11-26-batteries.md` (window boundary battery)
- [x] Playwright capture of the same behaviour across runs

## Impact / notes

A visit request accepted at 8:59 a.m. is outside the published window, so the brokerage receives a request for a time it does not handle — the visitor's expectation and the team's availability rules diverge, and the rule that is supposed to protect the schedule is the rule that drifts. Suggested fix: express the window as an explicit time range in the knowledge and let the platform/tool validate the requested time, rather than letting the model compare times from free text.
