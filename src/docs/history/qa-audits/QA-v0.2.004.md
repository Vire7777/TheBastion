# SOUPIR: The Bastion - v0.2.004 QA and evidence

## 1. What was verified

| Verification | Observation | Status |
| --- | --- | --- |
| Source integrity | Complete v0.2.003 `src/` retained, add tests/docs and minimal fixes | verified during packaging |
| Book library | Three English books, 44 chapters, 3 covers, six author references | PASS |
| JS validation | 368 modules, 57 required assets, 0 syntax errors | PASS |
| Story compilation | Tweego 2.1.1, real full SugarCube HTML | PASS |
| All Node tests | 32 non-overlapping shards, 1213 assertions from 1213 unique selected | PASS |
| Three-point Node regressions | Four new tests plus historical suites | PASS |
| Chromium isolated targeted | Actual compiled HTML, real DOM conversation clicks, 180ms guard, modals, save test | PASS |
| Chromium isolated broad smoke | Historical modal/gift scenario intermittently fails or stalls; cannot certify this test in v004 | INCOMPLETE |
| Native HTTP F5 with localStorage | Not tested in this environment for v004 | NOT TESTED |
| Full de novo 180-day v004 campaign | Not executed; v003 real day180 checkpoint migrated, day181 tick run | NOT TESTED |

## 2. State size and archive replay

Measured **UTF-8 byte length of JSON.stringify(State.variables)**, not compressed saved-slot size. Checkpoint files from a completed v0.2.003 simulation were loaded in a genuine v0.2.004 Node runtime. They are in the QA ZIP at `qa/long/checkpoint-*.json`.

| Snapshot | Original v003 bytes | v004 after recompact | Saved | Archived identities |
| --- | ---: | ---: | ---: | ---: |
| Day 60 | 998,804 | 969,514 | 29,290 | 47 |
| Day 120 | 1,253,013 | 1,185,554 | 67,459 | 118 |
| Day 180 | 1,373,872 | 1,279,569 | 94,303 | 155 |

All 155 archived identities at day 180 remained resolvable. After advancing through a day-181 world hook, no archived identity had regained the formerly redundant behavior, social-action, drug or player-memory profiles, and the day-181 payload was 1,280,720 bytes. Demographic counts were 29 children, 20 teenagers and 130 adults. Original EventLedger disappearance records remain resolvable.

**Interpretation:** the recurring post-archive profile leak is fixed in the tested day-tick pathway, saving about 6.9% of the day180 raw state. The **overall saved state still grows** because real lives and history are persistent. A constant-cost 180-day save is NOT claimed. Long-run performance and genuine native SugarCube save-slot sizes need separate measurement.

## 3. Named captives in a convoy

Using a real v004 runtime and a public List with specific adults/teenagers/children, the test obtained cargo through `ExpeditionYard.tributeCargoForEntry()`, applied an actual success outcome using `ExpeditionYard.applyConvoyDilemma(..., {type:'rescue',tributeEffect:'partialEscape'}, {outcome:'success'})`, then resolved the List with `BurnerPopulation200.resolve(day)`.

Assertions: cargo's `personIds` equal the published List's real IDs; a released captive is removed from the deliverable IDs; delivered, unsaved people are absent; the freed captive remains alive; his/her identity and the recorded rescue persist after JSON save/restore. This tests actual engine state transitions, **not an end-to-end browser player completing the convoy encounter**.

## 4. Interrupted biographies and the toy

The test made a living child disappear, spoke to her surviving mother about the existing lost plush and rendered the mother dialogue into the game conversation DOM. The disappearance EventLedger record was **not known to the player before rendering**, and became known only after the displayed answer. When the player returned the recovered plush, it went to the living mother, not into the absent child's inventory; the later event does not falsely list the missing child as witness/actor; save/load retained that custody.

A second test interrupted an existing Living Story by taking a co-protagonist. The preexisting episode remained in its history, the next live episode remained blocked, and a knowledgeable surviving participant could recall the absent person's name. The player's EventLedger knowledge was again taught only after actual conversation rendering. The archived profile can be mentioned without the appearance lookup crashing. This is an explicitly limited improvement: **not every Living Story, job incident or romance was tested**, and not all family grief now becomes audible automatically.

## 5. Reproduction

From the project root with Node >=22, Tweego 2.1.1 and Chromium:

```sh
node src/build/validate-book-library.mjs
node src/build/validate-javascript.mjs
TEST_FILTER='v004 three-point' node src/tests/run-tests.mjs
# requires the 3 checkpoints in qa/long from the separate QA archive:
node src/tests/archive-migration-check-004.mjs
TWEEGO_BIN="$PWD/tools/tweego/tweego" TWEGO_PATH="$PWD/tools/tweego/storyformats" node src/build/build-story.mjs --output build/SoupirTheBastion.html
CHROMIUM_BIN=/usr/bin/chromium node src/tests/browser-qa-v248.mjs --html build/SoupirTheBastion.html --expect-version 0.2.004 --timeout 25000
```

Full Node 32-shard command:

```sh
for i in $(seq 0 31); do
  TEST_SHARD_COUNT=32 TEST_SHARD_INDEX="$i" node src/tests/run-tests.mjs || exit 1
done
```

Log files for all 32 shards, complete migration figures, and the failing/incomplete general smoke attempts are included in the QA ZIP for independent review.
