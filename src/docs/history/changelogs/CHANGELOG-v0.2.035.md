# SOUPIR: The Bastion v0.2.035 — Material causes and lasting health consequences

Base: v0.2.034. These are extensions to the already shared `SocialFabric021` incident stream, not a new narrative engine or a separate child/adult system.

## Gameplay

- An inhabited neighbourhood can suffer either an obstructed filter or a contaminated storage cistern. The specific cause is fixed and recorded in `EventLedger` *before* the inhabitants become ill. Residents of any age can be affected; health effects use their existing illness system.
- A player who has **heard a firsthand account in a real displayed conversation** may examine the filter or the cistern in the relevant district. Examining the wrong apparatus cannot invent proof or identify the real cause. A failed examination stays inconclusive; a new attempt requires a later day.
- Investigation uses Observation, Medicine and Reasoning. Restoring the filter or cleaning the cistern uses Mechanics, Crafting and Observation. The relevant repair is available only after evidence of its actual cause.
- An additional emergency option uses Mechanics, Persuasion and Crafting to isolate the potentially contaminated water line while repairs remain outstanding. Isolation can stop new exposure but does **not** repair the defective installation, restore water services, or cure anyone already ill. Failed isolation is a real failure, with another attempt possible on a later day.
- Existing real repairers can independently correct either cause. Residents can recover through the existing NPC health clock whether or not the player intervened. Their recovery is recorded as a fact; they may mention it in a later real conversation, but the player learns nothing merely because the simulation advanced.
- Only an actual collaborator who witnessed the player's repair can thank them for their specific assistance. Another recovered patient can describe feeling better without claiming to know who repaired the water.
- All options and lines are translated into French, English, Spanish and Hungarian. No additional WorldState root, scheduler, actor, NPC or journal of truth has been added.

## Verification scope

- Dedicated `causal-water-035.test.mjs` suite covers hidden causes, incorrect hypotheses, cancelled/wrong-speaker or stale rendered lines, alternative repair, emergency isolation, autonomous repair, serialization, actual recoveries and language coverage.
- The v0.2.034 filter tests remain unchanged and continue to be executed.
- Production build uses Tweego 2.1.1/SugarCube with commercial audio rights preflight. `EventLedger` remains authoritative.

## Known boundaries

- These incidents do not yet alter the central water reserves, water market, player hydration or actual shortage mechanics; an isolated line is represented as a health precaution, not a full water-distribution model.
- The simulated health outcomes are stochastic and not every incident becomes a conversation. There is no guaranteed storyline or reward, and the player can remain entirely unaware of the outbreak.
- Ordinary NPC medical treatment remains governed by the existing health system. The water incident does not invent a new medical profession or quest.
