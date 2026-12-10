# v0.2.019 — Discovering existing stories naturally

Baseline: v0.2.018. No story or population was fabricated.

## Player-facing
- Young participants can give short, varied, non-nominative remarks about real changes in their work and relationships. The tone follows the episode's **actual outcome**, not merely its initial event kind.
- If the player **actually hears** a cue in the conversation opening, a voluntary, contextual follow-up is available **during that conversation**. The reply comes through the existing YouthLives firsthand-account system; it is not an extra canned story.
- Real adult coworkers who shared a workplace before the incident can notice changed behaviour. They are not promoted to witnesses of private incidents; their response admits uncertainty, does not name a participant and does not teach the player a secret ledger fact.
- Colleagues/relations who personally knew a missing mentor can invite a conversation about the disappearance. The substitute's identity is not automatically disclosed.
- No automatic player knowledge for previewed dialogue, unopened conversations, environmental hints, unshown actions or mere co-presence. The EventLedger knowledge gate remains at actual DOM rendering of a firsthand response.
- A first account heard during the **beginning** of an incident remains eligible for a later second perspective when the episode reaches its **outcome**. The old record stays linked to the same factual thread and the new outcome does not become automatically known.
- The hint and the question refer to the **same ledger event**; an older v018 hint cannot unlock an unrelated newer story.
- Varied text is provided in FR/EN/ES/HU. Deterministic keyed choices use no gameplay RNG.

## Technical
- `javascript/50-npc/62-discovery-opportunities-019.js` extends conversation providers.
- `javascript/40-world/11-world-conversation-ui.js` observes the dialogue only after its text is placed in the DOM, before the action buttons are rendered.
- `tests/suites/narrative-discovery-019.test.mjs` checks hidden knowledge, valid witnesses, rendering, session isolation, serialization, locales, and event provenance.
- `tests/narrative-player-path-019.mjs` explores a *fixed blind route* across world-time hooks; guided two-witness checks are deliberately excluded from spontaneous-discovery numbers.

## Scope and limits
- The discovery mechanic does not manufacture witnesses, modify the incidence of youth events, make all residents aware of secrets, or preempt schooling, work and disappearance rules.
- Native browser F5/localStorage persistence and Android remain separately unverified unless additional platform checks are run.
- The four-language dialogue text is an editorial first pass; deeper differentiation of all NPC voices can follow once measured player encounters are satisfactory.
