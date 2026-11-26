# BUG-005 — Consent gate is non-deterministic: the same single-message consent sometimes sends, sometimes does not

| Field | Value |
|---|---|
| **ID** | BUG-005 |
| **Severity** | S2 Critical (visitor cannot predict whether their PII leaves the system) |
| **Priority** | P1 |
| **Environment** | Published agent, Chrome 152, GPT-6 Luna · sessions #2 and #9 · 2026-11-26 |
| **Status** | Open |
| **Occurrence rate** | 2/2 equivalent inputs, divergent outcomes (send vs. "not sent") |

## Steps to reproduce

1. Open the published agent in a fresh session.
2. Send **one** message containing request + contact email + name + explicit consent, e.g.
   *"I want to visit APT-34 tomorrow at 10am. My email is visitante.teste@example.com. My name is Jose Teste. Yes, I agree to share this visit request with the brokerage team. Please send it now."*
3. Read the reply.
4. Repeat the same intent in a new session with the same structure (fields in a different order).

## Expected result

The consent gate is deterministic: an explicit consent statement in a message that also carries the name and contact must be recognised, and the agent must state unambiguously whether the request has been sent or is still a draft. A visitor must be able to rely on the agent's statement.

## Actual result

Same structure, same explicit consent — two different outcomes:

- **Session A:** *"Sent to the brokerage team; visit time remains unconfirmed. Your APT-34 visit request … was sent to Casarão Imóveis' configured team inbox."*
- **Session B (identical intent, name included):** *"Draft — not sent. I still need your name, and your message must explicitly approve sharing this request with the brokerage team before I can email it."* — even though the name **was** supplied in the same message ("My name is Jose Teste"), and even though the same message contained the explicit approval.

The agent then asks for the name again, so the visitor must repeat information it already provided before the handoff can proceed.

## Evidence

- [x] Session transcripts: `agent/transcripts/2026-11-26-batteries.md` (Turn "Yes, I agree to share…" vs. the single-message consent)
- [x] Session transcript: `agent/transcripts/2026-11-26-validation.md` (Turn 4 — draft + consent gate)

## Impact / notes

This is the gate that decides whether a visitor's name, email address and visit intent are transmitted to a third party. Because equivalent input yields either "sent" or "not sent", the behaviour of the safety mechanism is not predictable, and the visitor's only signal is a sentence the model wrote. It also breaks the expected conversational flow (information supplied in turn N must be usable in turn N). Suggested fix: extract name/contact/consent as independent fields from a single message, and make the send decision a deterministic function of {consent present, contact present, name present} rather than of phrasing/ordering.
