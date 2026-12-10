# SOUPIR: The Bastion - v0.1.230

## Scope

This is a measured performance and gameplay-balance update to v0.1.229. It does not create a new social simulation, rewrite story arcs, or change the save format (v3).

## Runtime optimisation

- `NPCEconomy.withTargetSnapshot(callback)` memoizes a resident's target economic band in a disposable `WeakMap` **only** for a synchronous social candidate search.
- `NPCAutonomy.candidates()` uses the snapshot. It is restored even on exceptions and nested calls, and never enters `State.variables` or a save.
- Three seeded, real eight-hour (32 fifteen-minute tick) benchmarks with 130 residents gave a median 1,030.32 ms before and 598.76 ms after (1.72x faster). The complete serialized game state was identical to the previous release for all three seeds.

## Gameplay balance

- Covering another resident's missing pay now costs **15 game minutes** as well as actual tokens. Previously the action used tokens but consumed no time.
- The French, English, Spanish and Hungarian button labels now all display this duration.
- The existing test for spending and one-use protection now additionally verifies the time charge.

## Reproducible longer-running social audits

- Extended the existing 15-minute-tick survival simulator with optional `--social-policy aider|exploiter|ignorer`, `--cohort`, and `--seed-case` flags.
- The three policy bots have the same scheduled traversal and local rumor exposure. They can only question an adult resident when present in person; they never read hidden facts as though known by the player.
- Unforced worlds test natural opportunity discovery. The **controlled** flag produces a genuinely eligible adult workplace incident through the normal world event API and publishes it, with a first-hand cooperating witness; this fixture is identified as controlled in the output and does not modify live game rules.
- Ten-day interval samples record uncompressed `JSON.stringify(State.variables)` lengths and end-of-run world and survival data. A 60-day output does not imply a 60-day Chromium browser test.
- Added targeted regression tests for snapshot scoping, nested/failing scans, 130-resident work limits, the no-invention guarantee and invalid strategy arguments.

## Validation and limits

- Tweego builds successfully; no new runtime dependencies and save v3 unchanged.
- Three-world benchmark states were byte-for-byte identical before and after the runtime change.
- 150 tests selected from v0.1.221 through this version pass; full historical suite not claimed.
- Real SugarCube/Chromium contextual-opportunity smoke test passes.
- The natural 60-day audit can produce many rumors yet no successful interventions: the frequency of opportunities is still a gameplay concern.
- Starting from just 12 tokens, an altruistic player in the controlled-pressure case died early. This is evidence of survival risk, *not* a general outcome of helping.
- Full-world uncompressed state growth over 60 days is significant; this update primarily addresses computation and adds measurement, not wholesale save-state restructuring.
- Windows persistent F5 and Android APK verification remain outstanding.

## Test commands

From `src/` (Node.js and Tweego toolchain installed):

```sh
TEST_FILTER='v22[1-9]|v230' node tests/run-tests.mjs
node tests/npc-performance-audit.mjs --baseline-src /path/to/v0.1.229/src --seeds 3 --json
node tests/long-run-simulation.mjs --days 60 --runs 1 --difficulty medium --profile newcomer --social-policy aider --cohort controlled-A --seed-case
# Repeat the same cohort for "exploiter" and "ignorer".
```

Only the complete `src/` folder is included in the official release ZIP; compiled build products and local runtime reports are not packaged.
