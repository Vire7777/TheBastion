# SOUPIR — v0.2.009 verification notes

## Verified

* JavaScript manifest and validation: **371 modules**, **57 declared runtime assets**, zero syntax errors. Tweego full compiled story build succeeded.
* Node suite: **1,247 passed, zero failed**, distributed across 32 independent shards. This is not a claim of one uninterrupted 1,247-test pass; each shard selected every 32nd test. Shard logs in QA archive.
* New youth tests: 14 passed, including real minors/co-location, no hidden knowledge from menus, delayed continuation, once-only player intervention, actual immigrant peer contact, actual Burner loss, non-Burner permanent departure, temporary expedition, rumour hearsay, serialization, bounded 120-day scheduling and four-language safety checks.
* Chromium game smoke **passed** with the v0.2.009 compiled HTML: navigation, library, SugarCube modal lifecycle, save/restore, languages, district UI, and mobile layout.
* Fresh world simulation (`v009-youth-fresh-A`, real `WorldTimeHooks`, 180 days): 84 youth incidents, 63 involving immigrants. Incidents: blame 19, sharedWork 22, exclude 22, welcome 21. Demography: no errors, final 179 residents (29 children, 20 adolescents, 130 adults). Peak recent youth scheduler 37 threads. All incident participants were real persistent residents; no unjustified Burner-disappearance claims or automatic player knowledge detected. **Telemetry note:** the initial JSON report also contains `resolvedSeenAtLeastOnce` and `interruptedSeenAtLeastOnce`, which accumulated *per-day inspections*, not unique stories. Those two fields must not be interpreted as distinct resolution counts; the audit source has been updated to count unique IDs on future reruns.

## What was not tested

* No independent Claude audit for this version (intentionally deferred at author's request).
* The specific new youth conversation and intervention paths are exercised in Node through their provider/rendering gates, but are **not** claimed as full real-click Chromium journeys.
* No Android physical-device APK/WebView QA and no dedicated native HTTP/F5 session test on this version.
* Tests do not establish that every named youngster will develop a long biography, nor that every incident will be discovered by a player.

## Reproduction

From the project root with its normal Tweego tools installed:

```sh
node src/build/validate-javascript.mjs
TEST_FILTER='v009 youth:' node src/tests/run-tests.mjs
TWEEGO_BIN="$PWD/tools/tweego/tweego" TWEEGO_PATH="$PWD/tools/tweego/storyformats" node src/build/build-story.mjs --output build/SoupirTheBastion.html
node src/tests/browser-smoke-isolated.mjs --html build/SoupirTheBastion.html
node src/tests/youth-long-audit-209.mjs qa/youth-180-days-009.json 180 v009-youth-fresh-A
```

For a fully sharded Node campaign, run `TEST_SHARD_COUNT=32 TEST_SHARD_INDEX=0..31` and sum non-overlapping shard results. Do not run the full unsharded suite under a very short execution timeout.
