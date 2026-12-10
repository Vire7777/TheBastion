# v053 engineering contract — compact social ties

## The only semantic equivalence permitted

For a directed social link `L`, define:

- `attraction`, `love`, `jealousy`, `resentment`, `fear`: when absent, the neutral numeric value is **0**;
- `secret`: when absent, the neutral Boolean value is **false**;
- every other property remains unmodified and may **never** be omitted by this optimization.

Compaction removes the six keys **only if** their values are exactly `0` or, for `secret`, exactly `false`. `null`, `undefined`, `NaN`, unusual strings and nonstandard values are not rewritten. Values and keys from archives, the EventLedger, NPC `playerMemory`, biographies, known facts, tasks and narrative receipts are never removed. Converting a missing key into any positive, negative or different value constitutes a defect.

The central `NPC.addRole` writer is responsible for nonzero values and resetting neutral values. Old links are migrated once, guarded by the persisted `npcLinksSparse053` flag. Neither the date, the identity, target, roles nor the underlying directed link changes. Saving is still normal SugarCube saving; no engine patches.

## Migration and QA

1. v052: load the entire preexisting `npcPopulation` array and all other roots unchanged.
2. v053: on `NPC.ensurePopulation()` call, omit neutral keys and store marker; subsequent calls must not recompact history. `NPC.ensureLink` creates new sparse links and `NPC.addRole` expands them only as needed.
3. Reference proofs in `src/tests/compare-npc-memory-053.mjs`: compare complete state from independent v052/v053 runtime bundles after restoring missing neutral defaults on both sides. Run fresh population seeds and J30/J90 fixtures, plus 4 actual time steps per checkpoint. No `JSON.stringify` equality is claimed between the raw save formats, by design.
4. Targeted suite confirms idempotence, family and secret retention, fresh updates, JSON reload and unchanged EventLedger/RNG.
5. Browser benchmark must report the median and raw samples rather than asserting a minimum speedup. Wall-clock timing may be noisy.

**Do not** extend compaction to established positive or negative relations, player memories, witnesses, Burner losses, permanent consequences, tasks or consumed event identifiers. Any future archive scheme needs separate versioned validation and real native save tests.

## Known limitations

- A v053 compact save opened by older v052 code is **not** a supported downgrade path: that older `NPC.addRole` writer can ignore fields absent from a compact link. Normal forward migration v052 → v053 is supported in the checked engine.
- Native HTTP F5, real persistent eight slots, Android/WebView and physical audio playback remain uncertified on this QA environment.
- Benchmark fixtures J30/J90 originate from an automated survival policy, not manual play, and do not measure long game sessions on a device.
