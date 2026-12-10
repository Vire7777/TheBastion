# SOUPIR: The Bastion - v0.1.246

## Scope

Transversal audit of existing narrative content and a first, conservative integration of the authored Living Stories with the discovery mechanics introduced in v242-v245. The original story engine, its characters, consequences, timing, and the 5% public-event trigger remain authoritative.

## Added

- `build/STORY-COVERAGE-v246.md` and `.json`: reproducible inventory of all 50 Living Stories (119 authored stages, 40 multi-stage) and 100 registered contextual-event definitions. Public rumour mappings, confidentiality requirements, and 26 potential physical-object adaptations are explicitly classified. This is a coverage inventory, not evidence that every story has five entrances.
- `build/audit-story-coverage-v246.mjs`: generator for both coverage files based on the existing catalogue and runtime public-event registry.
- `javascript/88-living-stories/95-story-connections-246.js`: a read-only bridge to the existing `ContextEvents.threads`, not another stateful story engine. Adults already involved in an authored story can be asked about prior witnessed episodes; when the *original* next stage is truly due, with all required living actors present in the right district, the existing stage can be offered in their ordinary conversation.
- The continuation uses the original Living Stories scene, its original choices and social effects, and the existing ContextEvents event lifecycle; no second 5% roll and no accelerated time gate. Checking a conversation option does not invent an opening scene, decide future choices, or reveal private truth.
- 22 carefully reviewed stories have designated PUBLIC scenes that may publish a generic local echo *only after the scene has actually occurred and the player has resolved it*. No hidden motive, private bargain, or intimate information is automatically released.
- All dialogue and rumour additions are localized in French, English, Spanish and Hungarian.
- A focused Chromium/DOM script for the appearance of a story continuation option under a synthetic district fixture, and 10 focused Node regression tests for stage timing, casting, privacy, language, and unchanged 5% trigger.

## Intentionally not changed

- All 50 authored openings remain player-first contextual encounters. This version does not claim those histories had previously happened in the off-screen autonomous world.
- The other 100 contextual-event definitions have been inventoried; they have NOT all been upgraded to reusable StoryObjects or NPC testimony. Their existing integrations remain. In particular, the direct rumour map is present for 15 of them; other bespoke rumours and outcomes are counted separately.
- The 26 object candidates have NOT been given movable, salable, destructible physical objects automatically. Each adaptation requires story-by-story semantic review.
- No new autonomous NPC acts, crimes, sexual scenes, child interactions, Burner selection, game economy rules, world-generation algorithms, or save-format migration.
- The user-facing 5% contextual-event probability and its RNG stream are unchanged.
- The `src` archive contains the full tree; it does not include compiled `build` artifacts outside `src`.

## Important validation boundaries

- JavaScript validator and full Tweego 2.1.1 compilation on the final sources.
- Regression tests are executed in individually recorded, non-overlapping shards; refer to `docs/history/qa-audits/TEST-RESULTS-v246.md` for the observed counts.
- Chromium targeted test verifies a real rendered conversation button in compiled HTML **with a synthetic district fixture**. It does not validate a complete natural-play click-through, a 45-day survival run, or HTTP-origin save/reload.
- Narrative coverage is an architectural/static runtime inventory, not evidence of the frequency or quality of stories actually heard. Claude's comparative 45-day/60-day protocol is still required.

## Next review priorities

1. Audit the 50 Living Stories after several real player conversations. Investigate those that expire before a player can encounter their next stage.
2. Prioritize selected old/contextual arcs with genuine NPC identities and memory for future deliberate connections; do not wire all 100 indiscriminately.
3. Verify public-rumour eligibility and local gossip reception in natural play (no secrets leaked by public echoes).
4. Improve actual stage activation from NPC conversation in a real browser, not just a synthetic UI fixture.
5. Keep the Burner List deferred until the living-world narrative criteria are met.
