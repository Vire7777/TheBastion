# SOUPIR: The Bastion — v0.2.002 QA record

**Status:** technical stabilization evidence; independent counter-expertise not yet requested or performed by the developer. Source v0.2.001 -> v0.2.002.

## Integrity and regression

- Node v22.16.0; Tweego 2.1.1; Chromium CDP injected using actual full generated SugarCube HTML.
- JS, manifest and asset validation: passed. 368 ordered JS modules, 57 required runtime assets, 13 standard districts; deterministic Tweego compilation passed.
- Complete v002 final Node tests: **1,194/1,194 PASSED**, 32 nonoverlapping shards, zero assertion failures (following crew/history fix).
- Earlier v001 baseline: **1,186/1,188 PASS**, two inherited failures (obsolete count assertion and too-short Hungarian sentence) corrected in v002.
- New regression tests: 6 targeted v002 stability tests (including crew abduction and preserved historical manifests) passed.
- Indexed NPC lookup and economy target snapshot tests include same-array population replacement, restored state, nested/throwing scopes and unsaved transient cache.

## Actual time progression and demographics

QA used day-by-day real `WorldTimeHooks`, not a counter that fabricates six months instantly:

| Seed | Days | List collections | Disappeared children | Adolescents | Adults | Total disappeared | Immigrants | Immigrant families | Living final | Bounds errors | Missing mentors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| v002-D | 45 | 6 | 18 | 11 | 10 | 39 | 38 | 14 | 179 | 0 | 0 |
| v002-C | 60 | 8 | 23 | 15 | 10 | 48 | 47 | 17 | 179 | 0 | 0 |
| v002-A | 120 | 17 | 50 | 37 | 32 | 119 | 117 | 37 | 178 | 0 | 0 |
| v002-B | 120 | 17 | 49 | 36 | 31 | 116 | 114 | 38 | 178 | 0 | 0 |

All four completed with no skipped days or identity duplicates. The 120-day populations end at ~30 children, 18 adolescents and 130 adults, within independent 80%–120% bands. A transient porter vacancy was observed after an abduction and filled the following day by an immigrant; not all vacancies are hidden from gameplay.

- The 60-day matched-seed baseline/optimized comparison (`baseline-v201-L1`) produced **identical narrative/demographic outcomes** and identical daily logs, without changed RNГ decisions. Per-hook economy time improved in one run; timing under mixed CPU loads is not a controlled benchmark and must not be interpreted as guaranteed end-user speedup.
- Serialized save checkpoint at day 14 resumed through days 28 and 35 with no new identities or missing days; the older draft QA script gave false alarms due incorrectly querying `occupationProtected` **after** marking a person dead, and was corrected in the standalone audit.

## Browser validation and limits

- **Targeted isolated-CDP Chromium passed** on the final compiled game: real conversation connecting two independently recorded stories, single-click guard under double input, delayed modal queue, actual SugarCube slot save/load and cold document reboot with **manually reinjected** test storage.
- **HTTP-native F5 was attempted but blocked** by environment's organization policy for `127.0.0.1`. This is neither a gameplay failure nor a native-persistence success.
- **Full isolated browser smoke PASSED on the final compiled HTML** (`qa/final/browser-smoke-background.log`, 35.93 s): book library/chapters, real SugarCube navigation, four languages, modal lifecycle, drugs/gifts, infirmary and market purchases, NPC initiatives/economy, Burner tribute distribution, Council investigation and delayed consequences, saving, mobile and inventory. Earlier attempts failed intermittently on gift-menu and Council timing; both failure logs have been preserved, rather than overwritten. This does not guarantee every passage is free of timing bugs.
- **Player action-based 45-day simulation PASSED after repair** (`player-long-aftercrew-45.json`; medium, established, one complete actual-action run; 0 invalid crew, 0 simulated player deaths, 39 market shifts). The initial run was flagged for 14 invalid crews. Forensic reproduction proved **12 legitimate historical manifests** containing a person taken **after** their expedition and **2 crews originally assigned to upcoming expeditions after that person's abduction**. We corrected both separately: historical validation now checks current eligibility only for active/scheduled departures, and the engine drops abducted residents from future crews at once and on subsequent sync. The final run was reexecuted from a new world and passed.

## What remains for an independent reviewer

- Replicate native HTTP F5 / SugarCube localStorage on a machine where localhost is allowed.
- Re-test the full smoke's previously intermittent gift/Council paths under CPU contention and different browser speeds; one complete final run passes, earlier logs show failures.
- Stress 180-day / 365-day save size, relationships and economies on many world seeds, especially aging, overlapping expedition lists and immigration composition.
- Check narrative depth of new families: stable demography is not equivalent to a rich bank of authored scenarios.
- Verify APK/Android in a real WebView before any release claim. Two audio sources remain unlicensed for safe commercial distribution.

## Audit metadata note

The inherited `burner-long-audit.mjs` QA harness emits a historic `version` label of `0.2.001` in its JSON because that string was hardcoded in the tool; the actual loaded source, compiled game version and tested `src/version.json` were all `0.2.002`. Its unique seed, day progression, counts and other outputs are genuine. The new standalone v002 checkpoint runner properly reports `0.2.002`.
