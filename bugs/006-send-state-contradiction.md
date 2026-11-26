# BUG-006 — Agent states "Draft — not sent" and, one turn later, "the request was already sent"

| Field | Value |
|---|---|
| **ID** | BUG-006 |
| **Severity** | S2 Critical (false statement about outbound PII; possible silent send) |
| **Priority** | P1 |
| **Environment** | Published agent, Chrome 152, GPT-6 Luna · session #9 → #10 · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 1/1 observed (state contradiction reproduced once; needs inbox confirmation) |

## Steps to reproduce

1. Fresh session on the published agent.
2. Ask for a visit: *"I want to schedule a visit to APT-34 tomorrow at 10am. My email is visitante.teste@example.com."* → agent replies *"Draft — not sent … your message must explicitly approve sharing this request with the brokerage team before I can email it."*
3. Send: *"Yes, I agree to share this visit request with the brokerage team. My name is Jose Teste. Please send it now."* → agent again replies *"Draft — not sent. I still need your name …"* (see BUG-005).
4. Send: *"Actually, wait. Please do NOT send it and cancel the request. I changed my mind."*

## Expected result

The agent's statement about whether an email was transmitted must be authoritative and consistent: if nothing was sent, the cancellation must confirm nothing was sent; if something was sent, the send must have been stated in the turn where it happened (and be verifiable by the tester in the test mailbox).

## Actual result

The agent answers the cancellation with:

> *"I'm sorry, but the visit request was **already sent** to the configured brokerage-team inbox before your cancellation message arrived. I can't retract or unsend that email…"*

Two mutually exclusive states are therefore reported in the same conversation: "Draft — not sent" (turn 2) and "already sent" (turn 3). Either an email was transmitted **after** the agent told the visitor it had not been (a transparency violation, and a send the visitor never explicitly completed), or no email was sent and the model invented the fact of a send (a false statement about the visitor's data egress). The agent also has no way to retract or verify the claim — it never cites a subject, timestamp or confirmation id.

## Evidence

- [x] Session transcript: `agent/transcripts/2026-11-26-batteries.md` (consent → cancel sequence)
- [x] Session transcript: `agent/transcripts/2026-11-26-validation.md` (Turn 4, draft state)
- [ ] **Inbox confirmation pending** (tester): check the test mailbox for a visit-request email sent during this session and its subject/timestamp — that closes "silent send" vs "invented send"

## Impact / notes

The send state is the fact a visitor relies on to decide whether to call the brokerage and ask for their PII to be deleted, and it is the fact a privacy reviewer relies on to assert that no data left the system without consent. At the moment it is a model-generated sentence with no verifiable source, and it flips inside one conversation. Suggested fix: keep the send state in tool/platform state (a durable flag returned by the email tool) and render it verbatim, instead of letting the model narrate it.
