# SOUPIR: The Bastion — v0.2.054 (2026-11-03)

## Narrative & player experience: listening to real residents

**Baseline:** v0.2.053 full source. **Design constraint:** the same EventLedger / ConversationProviders social truth, no new independent story generator and no foreknowledge of hidden events.

- Added an ordinary, non-spoiling **"Is there something you'd like to tell me?"** listening question to conversations with living residents (with distinct younger-person wording) in French, English, Spanish and Hungarian. A player can ask one resident once per in-game day. The choice's availability is unrelated to the number or presence of private life events; no hidden sequel is telegraphed by the menu.
- NPC willingness to answer reflects established mood and player-perception tone. Refusal does **not** reveal if a resident had a secret, and does not create a spurious consequential ledger event.
- A willing firsthand witness may recount an existing episode through `NPCBiography249` or two distinct, genuinely lived incidents through the existing `NPCBiography248` crossing renderer. Existing after-display observers alone commit knowledge and cooldowns; previewing an action or re-rendering does not teach the player a fact twice. No unrelated story is presented as causal evidence for another.
- Known-story follow-up invitations are no longer withheld by a random weekly offer; eligibility remains based only on already-known history and three-day per-resident cooldown. The fact that a sequel exists is not leaked by this action.
- Reworked six biography-ending templates in four languages to reduce repeated universal morals, and reduced optional pair-reflection to 40% deterministic chance. Suppressed doubled introductory stage directions in spontaneous leave interceptions, including their four localized formulations.
- Added an opt-out for *synthetic generic conversation events* in `EventLedger.prepareConversationResult`: new listening responses set `recordConversation:false` so refusals are not counted as real life stories. Substantive biographical facts continue to use the original display-gated EventLedger observers.

## Quality and editorial maintenance

- 12 added `narrative-experience-054.test.mjs` safety regressions: neutral menu, four languages, two real anecdotes, post-render single delivery, refusal opacity, absence of fabricated event, younger speaker copy, JSON reload, no world RNG consumption, reliable follow-up, and one farewell lead.
- Updated three older tests that pinned intentional older behaviour: `audit-008` (former random follow-up), `specialised-voices-045` (old editorial version for only six rewritten biography wrappers, preserved as historical reference; optional reflection now deterministic under a forced test roll). All remaining 462 original editorial keys and six additional witness voices retain their original strict snapshot checks.
- Extended the structured 35-day narrative harness with an optional listening policy and an explicit count of listening actions. This model is an autonomous society audit, not a human-playthrough simulation.
- Brought forward all preexisting assets, author books, 66 OGG tracks, 13 quarters, social consequences and development QA; no engine or rendering monkeypatch.

## Known limits

The same-seed 35-day automated audit in one central-square cohort provides only a small number of new firsthand accounts. Realistic in-game contact and event exposure remains a larger v0.2.055 design task. Human editorial review in all four languages, native HTTP F5/8-slot persistence, and Android/WebView are **not** certified by isolated Chromium or Node simulations.
