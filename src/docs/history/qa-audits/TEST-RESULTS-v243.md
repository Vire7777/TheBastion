# SOUPIR v0.1.243 - Technical verification record

## Code and build

- `node src/build/validate-javascript.mjs`: PASS, 360 modules, no missing,
  duplicate, cycle, direct-state or translation-key errors; 57 assets.
- `node src/build/build-story.mjs --tweego <Tweego 2.1.1 executable> --output <HTML>`:
  PASS, complete game HTML successfully compiled.

## Node regression

- 1,100 unique registered tests selected, 1,100 passed, 0 failed.
- Test suite run in 16 deterministic, non-overlapping modulo shards.
- Shards 0-3 and 7-15 completed whole. Shards 4-6 completed in four
  non-overlapping slices: positions [0,20), [20,40), [40,60), [60,69).
- These batches are NOT a single uninterrupted process.
- Includes 15 v243-specific assertions, including genuine completed forge
  shift, object persistence, save serialization, public rumour prerequisites,
  split truth/knowledge, age boundaries and all four locales.

## Chromium

- The existing `browser-smoke-isolated.mjs` loads the compiled HTML, opens
  the novel library, changes language and reads chapter 1 successfully.
- This script then fails in its legacy fast-click gift/conversation step
  (gift modal transition lock); full scripted smoke is therefore NOT passed.
- No verified 45-day played simulation, full HTTP-origin save/reload or Android
  forced-close regression for v243; external comparative audit is still needed.

## Narrative boundary

- Pilot loss appears only with a real eligible daughter and mother; no story
  is fabricated in worlds without an eligible family.
- New object discovery RNG uses keyed deterministic values, separate from
  the global 5-percent ContextEvents trigger.
- The saved object and hidden tokens are never duplicated by examine, sale,
  buy-back, generic removal, destruction or JSON save/load in targeted tests.
- Burners' List remains out of scope.
