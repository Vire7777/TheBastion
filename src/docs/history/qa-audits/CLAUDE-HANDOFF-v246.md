# Review requested from Claude - SOUPIR: The Bastion v0.1.246

Base: integral `src` tree, game version solely in `src/version.json`; save schema v3.

## Author's question

Do the many stories already present in The Bastion connect to the five discovery channels, or were those built only for the two recent examples (lost toy and debt notebook)? This version supplies a detailed coverage matrix and the first reusable bridge for all 50 authored Living Stories, while **not** asserting that all 100 older public-event definitions have been comprehensively rewired.

## Files to inspect

- `build/STORY-COVERAGE-v246.md` / `.json` - 50 authored stories, 100 contextual-event definitions, public echoes, object candidates, remaining uncovered areas.
- `build/audit-story-coverage-v246.mjs` - reproduce coverage without handwritten estimates.
- `javascript/88-living-stories/95-story-connections-246.js` - bridge from existing ContextEvents history to conversation topics and due continuations.
- `javascript/88-living-stories/00-living-stories.js` - existing choices and result notification hook.
- `javascript/40-world/11-world-conversation-ui.js` - safe dispatch of `launchLiving246`.
- `tests/suites/living-connections-246.test.mjs` - targeted runtime tests.
- `tests/browser-living-connections-246.mjs` - limited Chromium DOM probe using a synthetic district.

## Critical questions

1. From a legitimate district state, can a player **click** the NPC's continuation and experience the preexisting second stage with its original choices, consequences, and proper modal lifecycle? The developer's Chromium probe currently checks only the button's presence, not full end-to-end continuation.
2. Are there any private/secret stages incorrectly labelled public among the 22 curated public echoes? Is gossip limited to witnessed public facts without disclosing hidden motives?
3. Does the bridge respect its original due time, cast availability, story expiration, and save/reload without changing autonomous NPC acts? Does it accidentally suppress other context events?
4. Does adding dialog continuation change the intended pacing, ending frequency, or survival balance of the original 50 player-first Living Stories?
5. For the 100 older context events, propose a **prioritized second pass**: which have suitable actors, evidence, recurring physical objects and consequences, and which should remain one-off events? Avoid automatic conversion of generic atmosphere or private secrets into public gossip.
6. Repeat the 4 seeded 60-day scenarios plus several 45-day new-arrival browser runs. Record first/median heard testimony, complete chains actually heard, sanction echo, and coverage breadth. Be explicit about whether events were observed during action or read after a purge.
7. Check that the player-first scenario architecture remains clearly distinguished from autonomous histories existing before player contact. We have deliberately NOT manufactured pre-existing events for all scripted story openings.

## Editorial invariants

Mange-Douce is a sedating and digesting predator (not a drug); Verriers are animal/plant/fungus hybrids, Igniferes small lizards; the Bourdon, Rondes, Crocheuses, harvested mycelium sheets and bland insect paste belong to the day-to-day world. Adult coercion may be addressed without graphic depiction, but minors must never appear in sexual interactions. Preserve the undecidable ambiguity surrounding Matej, Maja and Jure. No player-affection targeting of the future Burner List.
