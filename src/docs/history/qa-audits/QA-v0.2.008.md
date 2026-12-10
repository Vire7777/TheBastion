# QA - SOUPIR: The Bastion v0.2.008

## Scope

Corrective release based on v0.2.007: overlapping Burner convoy manifests (C2), departure board caching (C1), exemptions and repeated nominations (C3), plausible immigrant parent ages and guardian/ward kinship (F1), repeated follow-up and plush speech, grief speech integration, named Burner rumours, and French/Spanish/Hungarian linguistic corrections (T1-T5).

No cross-version save migration requirement during development. No changes to the author's 180 initial characters, cohort bands, weekly Burner rhythms, or minor safety boundaries.

## Verified in this release

- Complete Node suite: **1233 passed / 0 failed / 1233 selected** in a single final run, `qa/node-full-008-final.log`.
- Additional selected audit tests: **11/11 passed**, including two successive weekly Lists, a JSON state roundtrip in the middle of the convoy, and the correct `convoyTooLate` behavior, `qa/targeted-008-final.log`.
- New fresh 180-day demographic simulation `v008-world-A`: **180/180 days completed, zero demographic errors, zero skipped days**. At day 180: 179 living (29 children, 20 teens, 130 adults), 148 removed, 147 new residents, 46 immigrant families, 25 public Lists, zero outstanding occupation deficits. Data: `qa/demography-180-008-A.json` and its JSON checkpoint.
- Independent 180-day kinship/deuil world `family-008-A`: **180/180 days completed, zero kinship errors**, 179 living, 158 removed. Data: `qa/family-deep-180-008.json`.
- Independent direct kinship audit from demographic snapshot day 180: **zero errors**, 152 bereavements, including guardian and ward losses. `qa/family-snapshot-180-008-A.json`.
- JavaScript validation, bundle and Tweego compilation: **370 modules, 57 runtime assets, zero syntax errors**. Final compiled test HTML SHA256 `aa660cb8332aed4c597a4581a6c2a1bad88318864b998ce24f30c27b011f8518`.
- Real Chromium smoke in a local HTTP test page and mobile viewport: passed in preliminary run; final build rerun recorded in `qa/browser-smoke-008-final.log`. It exercises actual compiled story interactions, not a real device.

## Limits and next independent audit

- Actual Android/WebView packaging, mobile device save durability, and human playthroughs are **not tested**.
- Native F5 with long real player saves was tested independently on v0.2.007 (Claude), not certified anew for v0.2.008; existing codec was left unchanged.
- Named-captive voyage cases C1-C3 were validated primarily via direct runtime tests and state reloading, not a complete convoy expedition played through clickable UI in a browser. This should be repeated by Claude as independent verification.
- The lost-toy mother's bereavement and interrupted Living Stories were tested for *reachable conditions*; these scenes should remain rare in organic play and were not forced into the automated conversational corpus.
- The two 180-day simulations used **different seeds**, hence different total captures.

## Reproduction commands (from project root)

```bash
TEST_FILTER='v008 correction' node src/tests/run-tests.mjs
node src/tests/run-tests.mjs
node src/tests/demography-long-audit-002.mjs --days 180 --seed v008-world-A --output qa/demography-180-008-A.json --checkpoint qa/demography-180-008-A-checkpoint.json --checkpoint-every 30
node src/tests/family-deep-audit-008.mjs 180 family-008-A
node src/tests/audit-family-snapshot-008.mjs qa/demography-180-008-A-checkpoint.json
TWEEGO_BIN="$PWD/tools/tweego/tweego" TWEEGO_PATH="$PWD/tools/tweego/storyformats" node src/build/build-story.mjs --output build/SoupirTheBastion.html
node src/tests/browser-smoke-isolated.mjs --html build/SoupirTheBastion.html
```

The repository's `src/` ZIP is source-only. The Tweego executable is a development tool, not shipped in the `src/` ZIP.
