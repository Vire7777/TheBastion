# SOUPIR: The Bastion v0.2.056 — Ongoing stories

Baseline: v0.2.055. Scope: interwoven-story continuation selection and removal of arbitrary story loss. No new story scripts, portraits, sound, books, economy or NPC relationship mechanics.

## Player-facing behavior

- Once the player has **actually opened** an authored Living Story, its next stages use the shared `living_ongoing_stories` contextual-event family instead of its original opening family. The same persisted thread, cast, history, flags and future choices are reused. There is no duplication or second narrative store.
- `living_ongoing_stories` has registry weight 10; each of the three opening-family definitions stays at weight 8. Both recent-definition and recent-family repetition penalties are bypassed ONLY for the ongoing definition. The standard 5% event-trigger roll is unchanged.
- Within the ongoing pool, every currently eligible story has equal draw weight. Nothing is selected from an empty pool; narrative eligibility and real actor/location/day requirements still apply.
- Removed the six-active-stories limit and the generic 21-day expiration for started authored stories. A thread persists until a real ending or genuine actor loss. The ordinary 1–3 day due time and specific stage conditions remain intact.
- Old `missed_encounter` timeouts from legacy saves are reopened without replacing actors or altering the recorded branch/history. Real closed/interrupted outcomes stay closed.
- A directly requested continuation through an existing NPC conversation is now attributed to `living_ongoing_stories` as well.

## Validation

- 57 targeted story/casting/legacy-expiry tests pass.
- 185 selected contextual and narrative regressions pass; Node shards 0–2 also pass (346 tests). The entire 1,841-test suite is NOT certified.
- Compiled Tweego/SugarCube HTML; structural and event-route validation pass.
- Real Chromium isolated-document story rendering, choice clicking, mobile layout, four languages and exclusive ongoing-pool eligibility pass. The isolation uses mock storage and substitutes large media, not HTTP F5/Android validation.
- Four 100-day random-route runs: 7 beginnings, 0 continuations; only 11 eligible ongoing opportunities across 1,108 event checks. This illustrates the separate problem of finding relevant actors/locations.
- Four 100-day follow-up-oriented runs compared on the same seeds against v055: v055 11 openings / 0 continuations / 4 expirations; v056 7 openings / 2 continuations / 0 expirations. Neither cohort simulates fully human-controlled survival.

The weight 10 is a tested starting value, not a statistically calibrated ideal. Real player follow-up access remains the principal bottleneck.
