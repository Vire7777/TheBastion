# SOUPIR: The Bastion — v0.2.024 — Shared social consequences

**Base:** v0.2.023. This is a consolidation and correctness release, not a new narrative system or a population expansion.

## Consolidation in the existing SocialFabric021

- `linkImpacts(actor,target,forward,backward)` is now the single constructor for directed `npcLink` impact payloads. Adult autonomy, adult everyday variety, adult causal follow-ups, and adult power pressure use the same two-person ordering. The **existing EventLedger** still applies each impact exactly once; no extra relationship update is performed by this constructor.
- `settlePair(actor,target,forward,backward,{friend,rival})` handles the immediately applied pair outcomes of **young peers and optional mediation**. Producer-specific deltas remain in their original modules. The existing friendship thresholds (trust >= 35 and affinity >= 30) and rivalry threshold (resentment >= 30) are activated only for the corresponding youth outcomes. Adults do not gain automatic friends/rivals from this helper.
- `due(day,dueDay,untilDay)` is now the same deterministic boundary test for youth episodes, adult sequels, and adult player-help follow-ups. Adult windows retain their expiry, while young peer stories remain pending after temporary expedition absence. No random draws, timestamps, queues, incidents, or people were added.

## Interventions are committed only after display

- `YouthLives209.act()` stages the optional `support` / `leaveAlone` decision rather than changing persistent state when the dialogue answer is prepared. Its real event, decision, and any player relationship benefit are committed by the already registered `observeDisplayed` callback, **after the exact answer is rendered**.
- Repeated rendering, a wrong NPC, an unavailable speaker, and a resolved episode cannot produce a new decision or farm social benefits. The committed choice continues to survive JSON save/load in the original `youthLives209.decisions` and `EventLedger` structures.
- `SocialFabric021.observeDisplayed` also checks the actual rendered speaker. A mediation no longer marks a case resolved when the pair update was rejected (e.g. one participant left); its pending state remains consistent with its young episode. Meal inspection no longer pays relationship rewards for a pair link update that did not succeed.

## Actual deletion / non-deletion inventory

**Removed or consolidated now:**

1. `YouthLives209.adjust` (in `50-npc/59-youth-lives-209.js`): an obsolete one-line link forwarder. Its only internal consumer is moved to `SocialFabric021.settlePair`.
2. Four copied two-direction `npcLink` object constructors from `50-npc/54-npc-social-autonomy.js`, `53c-npc-everyday-variety.js`, `53e-npc-causal-continuity.js`, and `52b-power-levers.js`: replaced by the one shared constructor while preserving all original per-story numeric effects.
3. Youth-specific friendship/rivalry promotion branching in `YouthLives209.settleRelation`: transferred to the existing substrate as optional policy, without changing the outcome table.
4. Direct persistence in the preparation branch of `YouthLives209.act`: transferred to its pre-existing on-render observer, not moved into a new engine.
5. Duplicated date-boundary comparisons in the youth episode, adult sequel, and adult help follow-up paths: replaced with `SocialFabric021.due`.

**Must remain for now:**

- `NPCAutonomy.step`, `NPCAutonomy.candidate`, `YouthLives209.tick`, `YouthLives209.advanceEpisode`: different age restrictions, event origins and daily pacing. Deleting them now would introduce gameplay changes.
- `NPCContinuity.queue` and `YouthLives209.state().episodes`: transient **scheduling** data, not copies of `EventLedger` truth. They have different expiry and post-absence rules.
- `NPCAutonomy.hearRumour` and `YouthLives209.hearRumour`: these both remain called by `41-rumours/20-rumours-system.js`, and are directly tested. Their reliability, already-known logic, and name policies differ. A future targeted migration should centralize their common checks with rumour/eyewitness non-omniscience tests **before** removing either API.
- `NPCAutonomy.effects` / `YouthLives209.settleRelation`: the numeric age-specific choices and the ledger-immediate application distinction are intentional, even though their shared plumbing is now common.

## Invariants and limits

- The core 180 resident population, age restrictions, Burner Lists, existing calendar, storyline cadence, player knowledge ledger, and SugarCube v3 save format remain unchanged. No sexual interactions involving minors were introduced.
- `SocialFabric021` is still the **one existing shared social substrate**, with only its two historic producers registered. `EventLedger` remains the only fact/knowledge store.
- The former `0.2.023` version-specific historical test now accepts later SocialFabric revisions while retaining its functional assertions.
- This change does not assert native Android or persistent WebView support. Such integration requires explicit platform tests; isolated Chromium is not a substitute.

## QA scope

- A dedicated v0.2.024 regression suite checks both age paths, relationship directions, friendship/rivalry thresholds, precise due windows, no reward on preview, wrong speaker, interruption, one-time choice, JSON reload, and mediation state alignment.
- Existing functional tests, static JavaScript validation, commercial Tweego compilation, browser integration, and seeded 60-day parity are release gates; their observed results belong in the accompanying QA report.
