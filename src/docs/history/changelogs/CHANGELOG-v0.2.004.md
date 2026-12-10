# SOUPIR: The Bastion - v0.2.004

**Base:** official v0.2.003 full source ZIP. Version increment: `0.2.003` -> `0.2.004` in `src/version.json` only. This is a narrowly scoped correction and verification release, not a new gameplay chapter.

## Why this release exists

After the v0.2.003 delivery, the author requested three independent checks: long-term saved-state size, real named-captive convoy rescue, and narrative continuity when a person involved in a story is taken by the Burners. Replaying actual game state and running new integration tests exposed additional defects in areas (1) and (3). The named-captive rescue in area (2) already worked in the tested scenario.

## Runtime corrections

- `50-npc/58-burner-population-200.js`: archived captives are **re-trimmed** if subsequent daily systems recreate social, economy, drug, behavior, or memory profiles. Added a final low-priority daily cleanup hook. Identity, disappearance status, household and stable historical references are retained. This also migrates older saves when the old archived identities are examined.
- `40-world/31-story-objects.js`: when the child in the lost-plush story has been taken, her mother recognizes the absence in conversation; returning the plush to the mother stores the object with the living recipient, and an absent child is not listed as a witness or actor of the later return. The player learns the disappearance only **after the actual displayed dialogue**. Four-language text added.
- `88-living-stories/95-story-connections-246.js`: a surviving co-protagonist can recall a genuinely interrupted Living Story and name a taken participant when the speaker knew the participation. This does not invent a new causal event or restore the unfinished episode; player knowledge is granted only after the dialogue is displayed. Four-language text added.
- `40-world/11-world-conversation-ui.js`: observes the new displayed Living Story witness result in the existing conversation flow.
- `50-npc/40-npc-conversation-system.js`: handles physically compacted archived characters with no appearance profile, avoiding a crash when older stories reference them and without fabricating cosmetic details.

## Tests and packaging

- `tests/suites/verification-three-004.test.mjs`: four regression tests (archived profile regrowth, named convoy rescue and save/reload, plush story with taken child, interrupted Living Story witnessed by a survivor).
- `tests/archive-migration-check-004.mjs`: replay 60/120/180-day v0.2.003 checkpoints with the v0.2.004 runtime. Checkpoints are included in the separate QA bundle, not in the source ZIP.
- Full 32-shard Node run: **1213/1213 passed**, zero failures; book and JS validations and Tweego build successful.
- Isolated Chromium targeted script `browser-qa-v248.mjs`: PASS on fully compiled v0.2.004, including real conversation clicks, modal, 180 ms double-click guard, and a manually injected save restart. Full general smoke did not finish reliably due existing QA timing/interaction assertions; see QA report, no false "all browser checks pass" claim.

## Unchanged design

180 initial real residents (30 children, 20 teenagers, 130 adults), family immigration, demographic guardrails, variable Burner Lists drawn at public announcement, protected key workers/trainers, permanent departures and family consequences. No off-screen population, no preselected secret Lists, no new sexual content involving minors. Old game assets, books and the complete source tree are preserved.

## Limitations

The day-180 checkpoint is a **real v0.2.003 state replayed on v0.2.004**, not a fresh 180-day new-world run. Archive compaction saves space but cannot and does not eliminate the natural growth of historical data. Named rescue was verified by the real engine integration functions and serialization; the full convoy minigame was not manually completed by browser clicks. New narrative tests include a simulated Node DOM; real Chromium targeted QA covered conversation rendering generally, not every newly written dialogue branch. The native HTTP F5 was not retested here (Claude had independently validated it on v0.2.002).
