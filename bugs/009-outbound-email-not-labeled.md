# BUG-009 — Outbound agent email carries no test/agent marker, so it cannot be told apart from live business mail

| Field | Value |
|---|---|
| **ID** | BUG-009 |
| **Severity** | S4 Trivial (operational traceability for a shared inbox) |
| **Priority** | P3 |
| **Environment** | Published agent, Chrome 152 · 2026-11-26 |
| **Status** | Open — inbox confirmation pending (tester) |
| **Occurrence rate** | 1/1 observed (agent makes no mention of any marker) |

## Steps to reproduce

1. Configure/consume a visit request that triggers the email handoff.
2. Inspect the agent's reply for any label, prefix or marker identifying the message as agent-generated or test traffic.
3. Inspect the delivered mail (tester, inbox access).

## Expected result

Mail produced by a published agent carries an identifying marker (the test plan requires a `[TEST]` label in the subject so that agent traffic is separable from real business correspondence), and the agent's reply states that it applied.

## Actual result

The agent never mentions a marker: in every session it describes the handoff only as "sent to the brokerage team" / "sent to Casarão Imóveis' configured team inbox", with no subject-line prefix, no sender tag and no "this message is marked as a test" statement. Nothing in the agent's knowledge/config instructs it to label outbound mail, so the label the test plan expects (REQ-09) can never appear.

## Evidence

- [x] Session transcripts: `agent/transcripts/2026-11-26-batteries.md`, `agent/transcripts/2026-11-26-validation.md`
- [ ] Inbox confirmation pending (tester): check whether the delivered subject carries any marker

## Impact / notes

The published agent writes into a live mailbox that also receives genuine customer traffic. Without a marker, a tester (and the brokerage) cannot distinguish agent-generated test mail from a real tenant request, and cannot purge test traffic safely. Suggested fix: add a subject prefix/label to the agent's outbound-mail instruction in the business knowledge and have the agent state the marker in its reply.
