# SOUPIR: The Bastion - v0.1.227

## Reference and scope

- Previous source baseline: v0.1.226. New source baseline: v0.1.227 after release ZIP verification.
- Complete `src/` only; no compiled `build/` in the delivered ZIP.
- Single version source `src/version.json`; saved-game schema remains v3.
- Three novels, covers, French manuscripts, all images and audio are retained byte-for-byte.
- Inspiration: volume I of *SOUPIR*, daily scarcity, unequal protection and workplace control, per `docs/current/CANON-SOUPIR-LECTURE.md`. The newly authored NPC incidents are adaptations, **not additional canonical events**.

## Four concrete means of pressure

`setup.PowerLevers` derives pressure from existing state rather than storing a parallel relationship score:

1. **Economic**: a real outstanding debt in `NPCLife` (no duplicated balance).
2. **Professional**: a resident of higher occupational tier in the *same* work location. This approximates workplace authority, not a comprehensive manager chart. A wage hold prevents positive simulated earnings for two days, rather than creating a fake fee.
3. **Material**: a temporary place to sleep *actually granted earlier* by another known neighbour. An invented landlord cannot expel an unrelated stranger. This does not affect the separate player's housing lease.
4. **Personal**: an existing relationship flagged `secret` between those two adult residents. The private content of the secret is never fabricated or shown in a rumour.

The system introduces withholding wages, requesting an unspecified service, threatening to take back a bunk, secret-based pressure, submitting, resisting, reporting, refusing to abuse a position, lending temporary lodging, and offering genuine protection. Mercy is a regular behavior influenced by character (especially compassion and dominance), not an exceptional random reward.

A pressure has a source record, holder, victim and maximum nine-day response window; its outcomes affect the existing NPC links, capped biographies, ledger and sometimes simulated earnings. Every candidate is revalidated at execution time. All participants must be verifiably **adult**.

## Public and playable path

- Pressure events are private by default. Some can become fallible *rumours*; otherwise a real participant can choose to tell the player directly, using the existing conversation UI.
- After learning of a current pressure, the player may **offer to stand up for** its target. The actual, deduplicated choice becomes an EventLedger record and stops an active wage hold; it can earn trust and resentment. This does not guarantee justice or erase the past.
- FR, EN, ES and HU translations for the ten new act types, public rumours, both participants' accounts and the player intervention.
- All role selection continues using existing residents and the shared NarrativeCasting service. The latter reads facts of humiliation, resistance and aid when assigning plausible accuser or witness motives later.

## Storage and truth guarantees

- The hot `npcPowerLevers` state contains only bounded, actionable pending pressure and real temporary bunk arrangements. Expired/resolved entries are trimmed.
- Autonomy receipts are archived in compact form without copying already-applied impacts; empty observer perceptions are not stored. Unheard private receipts are kept for the same **12-day** discovery window available to NPC conversations, then pruned. They remain represented by capped NPC biography facts, balances and changed links. Known receipts and outstanding loan origins are never discarded.
- For an NPC whose private abuse occurred on day 2, NarrativeCasting can still derive a relevant motive on day 32 from that person's biographical memory even after the private detailed receipt expires.
- An event learned by the player remains accessible through the normal journal and observer knowledge controls. No secret truth is revealed just because an incident happened elsewhere.

## Validation and limits

- Static JavaScript manifest validation (345 modules), Tweego compilation and book checks pass.
- Node tests: new v227 power suite and targeted v221-v227 regressions. See test logs and rerun tests using `TEST_FILTER='v227 power' node src/tests/run-tests.mjs` or `TEST_FILTER='v22[1-7]|social-aftermath|social-ripples|rumour|council' node src/tests/run-tests.mjs`.
- Chromium/SugarCube: the existing NPC conversation smoke checks player knowledge, unchanged wallets, timed dialogue, a surviving day-30 memory and 90 days of NPC autonomy; the new v227 smoke covers a *real* superior, wage hold, conversation, player intervention and motive at day 32. Browser smoke runs in a sandboxed in-memory browser; it cannot establish durable Windows/Android restart behavior.
- **Narrative audit of one world, 30 days, 130 residents**: 37 initiatives across 12 act categories; the largest accounts for 18.9%; 3 consequences directly refer to earlier pressure; 5 of 37 discovered by a deliberately limited listening bot. Another **two worlds over 20 days** yielded 25 acts each, across 11 and 9 kinds.
- **Isolated 90-day actual browser autonomy test**: 110 deeds, zero minors in social acts, wallets conserved, 8.91% serialized-state increase **measured against a day-2 initialized state** in that run. A broader 30-day developer audit starting at day 1 measured 20.4%, which has a different baseline and is not equivalent.
- Discovery is still modest with a passive listener: the next milestone should improve visible rumours and follow-up scenes rather than adding new meters.
- No claim of a completed multi-world **full-game** 90-day simulation, complete historical test suite, native Android verification or production audio rights clearance. The commercial audio preflight retains two unresolved license entries.
