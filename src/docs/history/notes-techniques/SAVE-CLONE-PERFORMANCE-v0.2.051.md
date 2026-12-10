# Transition clone performance / engineering contract v0.2.051

## Baseline and bottleneck

1. The quarter-travel game-time simulation remains approximately constant as worlds age.
2. `State.create()` clones the growing `State.variables` root during navigation. `Config.history.maxStates=1` does not remove the cost of copying that root.
3. At J300 the source of state growth is principally `eventLedger` (~872 KB in v050) and `npcPopulation` (~1,125 KB). A protected compact life history must not be deleted merely to lower the file size.
4. The Chrome and Node measurement harnesses are kept in the QA archive. Compare matching seed and day; repeat medians under similar CPU load before making absolute platform claims.

## Invariants that must survive optimization

- Every `EventLedger.emit` with the same non-transient ID applies its effects at most once, even after records are archived, discarded or saved and loaded.
- `EventLedger.has(id)` checks both packed and recent processed IDs; `NPCAutonomy` uses `forgetProcessed` when an intentionally repeatable action is cleared.
- Old saves lacking `processedPacked` load without resetting `processed` or changing save format v3.
- Deletion is limited to known-safe, resolved, unobserved low-stakes event types. A player's journal and known-to-player source event never disappear. Burner departures and their follow-up memories remain.
- Relationship scores, identity, work, pregnancy, family, professions, skills, active obligations and quests are not modified to obtain benchmark results.
- There is no stochastic variation introduced into event selection for this optimization, and no new social simulation or background archiving worker.

## Next performance priority

After this low-risk reduction, continue to investigate the historical `npcPopulation` payload and transient non-gameplay UI caches. Do not freeze or detach NPC state from SugarCube without exhaustive native save/reload and long-running real-browser verification. Keep recorded results distinct: fresh-run game, migrated old save and synthetic cloning benchmarks.
