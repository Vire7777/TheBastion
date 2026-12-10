# SOUPIR: The Bastion — v0.2.028

## Whole-project audit and removal of redundant narrative state

Source baseline: v0.2.027. Full source release. No new social engine, inhabitants, storyline or minor-related adult mechanics.

- Audited the runtime modules, tests, stories, styles, persistent roots, hooks and conversation providers. Static findings are captured separately in the QA archive; similar code is not automatically treated as safe to merge.
- Moved the seven independently saved narrative read-receipt / episode-follow-up streams (`npcPrivate245`, `npcStoryBridge247`, `npcBiography248`, `npcBiography249`, `narrativeAftermath017`, `twoPerspectives018`, `witnessTrails020`) under `SocialFabric021.stream`, preserving their original values, guards and schedule semantics.
- Moved the social calendar's `startWeekday` stream under the same social state. The weekday remains seed-derived without consuming gameplay RNG.
- Bumped the common social state schema to v8. Development saves from earlier versions are not migrated; obsolete former roots are discarded. EventLedger remains the sole store for social event truth, player knowledge and event effects. Producer states and temporary queues remain distinct only where the data and timing semantics differ.
- Reused the common resident presence check for narrative aftermath, and a single youth episode lookup in a second-perspective provider, avoiding repeated filtering/sorting logic.
- Removed redundant `NPCContinuity.schedulePlayerSanction`. Council-related delayed sanctions now use the existing `NPCContinuity.schedule` queue, with the historic actor, target, 9–15-day deadline, 26-day expiry and idempotency retained.
- Removed the unused third argument to the autonomy `SocialFabric021.stream` call and updated the development tests to the schema v8 contract.
- Added 11 targeted regression tests for relocated state, serialization, the absence of extra EventLedger writes, council sanctions and historical scheduling priorities.

## Checks and limitations

- 1,451 unique tests passed across 69 shards; one historical test assertion referring to schema v7 was corrected and its shard rerun successfully.
- Narrative parity on a deterministic 60-day campaign is byte-identical to v0.2.027 (73 adult events, 28 youth episodes).
- Source-wide static audit is an inventory / duplicate candidate screen; it is not equivalent to proving every possible narrative/gameplay state. Independent game systems with domain-specific lifecycle or saved data were intentionally not removed.
- Native HTTP/HTTPS F5 persistence, an Android APK, and extended complete-world-state parity are not certified by these checks.
