# SOUPIR: The Bastion — v0.2.059

**Base:** v0.2.058. **Focus:** source-backed fixes from the November 3 narrative, localization and architecture audit; no 45/60/100-day NPC simulation in this release QA.

## Gameplay and narrative

- Fixed the old, still-reachable Hum-stops contextual story: the prose in FR/EN/ES/HU no longer says the Hum returns after mere seconds while the actual interruption lasts 180 in-game minutes. Its audio scheduling and the existing HumActivity owner are unchanged.
- Spoiled-food outbreaks now sample **two distinct eligible residents without replacement**, by stable deterministic keys, instead of the first adult and first youth. Two adults, two young people, or a mixed pair can be affected. Withdrawal can be performed by a real, eligible worker sampled from the actual local worker pool instead of always choosing the first. No fictional illnesses or spawned residents.
- A private-life thread can reveal **at most one chapter on a given game day**, even when the player visits a second witness. The receipt is written only once a genuine reply has been rendered; later days and legitimate old continuations remain available.
- The open-ended invitation to tell a story now checks the **real actions already offered by existing social producers** (private-life accounts, material testimony, biographical testimony and young people's real accounts) before its existing biographical fallback. No new story engine, duplicate ledger, automatic name revelation or secret-topic menu labels are introduced.
- Maintains `ongoing_stories` contextual-family weight **20**, opening families 8, and 5% eligible-action contextual trigger. No automatic NPC teleportation, guaranteed sequel, or artificial chapter completion.

## Text and interface

- Fixed per-district grammatical French prepositional phrases in public notices; `au manufacture d'insectes` is no longer produced.
- Adult/young question forms and search introductions are age-sensitive for FR, ES and HU. English uses the same neutral wording for both ages. Residents' spontaneous speech is not forced to mimic the player's register.
- Normalized 120 missing narrow no-break-space quote delimiters in authored French district texts; the rest of the literary corpus was not globally rewritten.
- Removed the artificial +1 token minimum surge from local scarcity pricing. One-token prices are not automatically doubled by a small positive multiplier; higher prices continue to be rounded according to the ordinary price mechanism.

## Code and tests

- Several contextual/public actors are now selected from real candidates by stable seeded sampling, not the first resident ID. Designated unique officers and site supervisors retain their actual roles.
- Added an ephemeral `WeakMap` cache for the EventLedger index of player-followed social threads, invalidated on new events, spoken testimony, taught perceptions and archive pruning. No additional save root or parallel ledger.
- Added `audit-repairs-059.test.mjs`, and adapted legacy scarcity tests that had coupled their fixtures to first-ID selection or mandatory adult+young outbreaks.
- Existing canonical Cendriers registration, the intentional one-scene stories and the layered social-provider interfaces were preserved; these audit items were not demonstrable defects.

## Verification limits

- JS manifest validation: 411 modules; event-route audit: 21 shared routes, 0 errors; book library: 44 English chapters; audio rights: 66/66 documented.
- Targeted regression suites and isolated Chromium smoke were run. Full 1,868-test Node suite, native HTTP F5 persistence, Android/WebView and multi-profile 45/60/100-day NPC campaigns were not certified in this pass.
- No Tweego binary was available in this environment. The playable HTML was produced by surgically replacing the JavaScript bundle in the **byte-verified v0.2.058 SugarCube shell**; original v0.2.058 compiled user script exactly matched the deterministic v0.2.058 source rebuild. Game passages, styles, native SugarCube runtime and all assets remained unchanged.
