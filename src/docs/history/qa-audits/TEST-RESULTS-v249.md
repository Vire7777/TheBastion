# SOUPIR: The Bastion - v0.1.249 Technical Validation

## Source and compilation

- Official v248 base: 771 files, SHA-256 `da9ea579843966ae2d7495e15b88bdd617f1ffe5a4bf9c9b935eb9c08186f0dd`.
- Node.js `22.16.0`, Tweego `2.1.1` (SugarCube 2.30) and Chromium CDP isolated mode.
- `node src/build/validate-book-library.mjs`: **passed**. Three English novels, 44 chapter segments, 3 covers, 6 original author-book references present.
- `node src/build/validate-javascript.mjs`: **passed**. 367 modules, 57 assets; no undeclared modules, syntax errors, direct state mutations, missing resources or duplicate translation keys.
- `TWEEGO_BIN=tools/tweego/tweego TWEGO_PATH=tools/tweego/storyformats node src/build/build-story.mjs --output build/SoupirTheBastion.html`: **passed**.
- Compiled HTML SHA-256: `88beedae9d2b190fb6972e8b98470f04ac28483a807c2ebaabb702e911a2d7cd`.
- Deterministic JS SHA-256: `9fa0be530cf29a80866d88f2e60063ec6f3ea0ee563b04adbcefc4336e8d2e1a`.

## Node regressions

- **1,175 passed, 0 failed** (32 shards; each test selected exactly once, on the definitive v249 engine source).
- Previously existing biography and discovery assertions retained except for one updated expectation: an ordinary mood reply now has metadata `kind=ordinary`; tests still assert that unpublished rumours or confidential facts are not disclosed.
- 13 new focused biography tests cover four-language translations, biography ordering, knowledge after actual rendering, save roundtrip, no 5% reroll, single-fragment disclosures, four-language wording, nonspoiling follow-up and next witnessed fragment delivery.
- Individual deterministic shard logs are included in the separate QA bundle, not necessary for runtime source compilation.

## Real Chromium on the compiled HTML

- Targeted Chrome DevTools Protocol test: **passed**. Real dialogue DOM click with two genuine EventLedger records, actual displayed biographical crossing and player knowledge taught after rendering, two physical mouse clicks at 180 ms costing one timed action, queued modal with no reroll, SugarCube slot restore and a document restart with QA storage **manually re-injected**.
- The isolated full smoke test **passed** again on the definitive v249 compiled source, after the final gender-agreement and duplicate-wording fixes. It covers the library, languages, work, dialogue, inventory, investigations, modal/sugarcube transitions and mobile layout. Its raw run log is included in the QA package.
- **NOT tested:** native HTTP or file-origin F5 persistence on a real unmodified browser origin. The CDP harness substitutes test storage; the previous managed Chromium environment blocks `127.0.0.1` and `file://`.
- Android APK, native mobile WebView save and distribution rights are not certified by a Chromium smoke test.

## Narrative results

The first independent 5 x 45-day established-resident benchmark and 4 x 60-day social-model benchmark on v249 had zero simulation errors. The source was then revised for more human wordings and a player-driven, nonspoiling follow-up question; final-source re-runs are catalogued in `NARRATIVE-AUDIT-v249.md`.

## Delivery

Source ZIP must include **all** `src/` files, including all six books and media. No compiler HTML inside the source ZIP. The historical 771 files must all be present and CRC verified; checksum and file count are published alongside the deliverable.
