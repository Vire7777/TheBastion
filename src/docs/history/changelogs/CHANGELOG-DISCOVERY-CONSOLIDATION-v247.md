# SOUPIR: The Bastion - v0.1.247

## Purpose

Stabilize and make discoverable the systems built in v242-v246. No Burner List, no new quest engine, no independent StoryDiscovery truth ledger. The prior version's 5% roll probability stays unchanged, but there are now more **completed gameplay actions** that request a single roll. The aggregate number of contextual events can therefore increase.

## Gameplay and narrative changes

- Context events: a single persisted, keyed completion opportunity is queued after successful meaningful travel, waiting, work, rest, meals, conversations, investigations and other timed activities. Fifteen-minute internal time slices do not create separate opportunities. Structured scenes and blocking panels delay the check until the current action can safely finish. A pending delayed event is not retroactively relocated or allowed to interrupt an ongoing dialogue. `GameTime.advance` and the contextual events registry share the same path. The global 5% public roll (`context-event-trigger`) is not raised or replaced by the toy's discovery RNG.
- The public-social candidate reader now includes *archived* autonomous `EventLedger` acts, which had made the v244 echo system silently empty in normal simulations. Echoes still require suitable co-present, adult, living actors and a genuinely public context.
- The 50 Living Stories remain player-first authored scenes; they are not converted into a simulated secret past. The conversational next-stage bridge reconciles expired stories before presenting choices and checks the current stage before closing dialogue. Repeated historical recaps receive a cooldown. The public rumor mapping excludes `quarantine_mark`, the private `invisible_overtime/colleague` episode, and other ambiguously private or mismatched cases (18 mapped public stories now, rather than 22).
- A new lightweight `NPCStoryBridge247` reads actual source events and published rumors, using ordinary `bastion` and `wellbeing` conversations. The mother/child toy story follows the events actually reached: loss, quarrel, public plea, and any subsequent real help. The person is not required to announce each stage. Gossip is learned only when the resulting conversation is rendered, not when menu items are prepared.
- Existing Bastion Gazette can publish a *lost stuffed toy* notice after the family has reported the loss and the mother elects to advertise. The notice never mentions money sewn inside the toy and can disappear from subsequent editions if the toy is returned.
- Extortion notebook: use already recorded real debts where possible, then fill to one-to-four entries with persistent racketeers' **alleged claims** involving actual adult NPCs. This is deliberately gameplay-first; it does **not** assert that a loan or earlier cash transfer happened. Notebook remains a unique physical StoryObject; the claims can be challenged and remembered.
- The stuffed-toy story uses the campaign seed when rolling loss, discovery and rumor opportunities; different worlds no longer share a fixed toy-loss calendar. Spanish and Hungarian toy confessions no longer invent drinking without a causal source. Notebook, Gazette and personal accounts remain four-language localized.
- Housing storage, retrieval and theft now coordinate unique-object holder state with the token in the player's inventory, avoiding phantom copies.
- Conversation exit actions protect the next render against a delayed second click and correct the `const` reassignment error; the same on-screen action cannot be applied twice. A direct coercive option involving an adult also checks that the player character is an adult.
- Fixed the older assembly-house young-priest `.length` error on a non-array object. Some recurring narrative preambles are now optional rather than mechanically repeated.

## Technical changes

- New `javascript/50-npc/57c-story-bridge-247.js` and manifest entry; `setup.NPCStoryBridge247` has no source-of-truth history, only a small cooldown / told-state for dialogue.
- Changes in `40-world/35-context-events-system.js`, `40-world/10-world-system.js`, activity hooks and affected story systems; `ContextEvents.TRIGGER_CHANCE` remains `5`.
- Added 10 focused v247 regression cases in `tests/suites/discovery-consolidation-247.test.mjs` and registered in `tests/run-tests.mjs`. Adjusted prior assertions that had depended on no roll after training or on strictly preexisting notebook debts.
- Save-state schema remains v3; version string stored in `src/version.json` as `0.1.247`.

## Limitations / needs a further audit

- The 100 contextual definitions and 50 Living Stories have not all been given five discovery channels or material artifacts. This release targets actual bottlenecks and selected existing systems.
- A browser-origin HTTP save/restore round trip is NOT validated in this environment. Narrow compiled-SugarCube real-DOM tests pass for private pleas and rendered living-story continuation, with synthetic starting conditions.
- Not yet verified: comparative 5 newcomer games of 45 days, 4 established worlds of 60 days, first public echo frequency in naturally played sessions, or the percentage of gang encounters generating notebook claims. Claude should compare story exposure with v0.1.246, keeping the NPC social truth world independent of player curiosity.
- Old French agreement/elision and dialogue repetition issues are not all exhaustively fixed in this release. The new personal story bridge only adds examples; it is not a universal cross-biography engine.
- Two audio rights records remain unresolved from earlier versions; use this source for development and audit, not for commercial distribution without clearance.
