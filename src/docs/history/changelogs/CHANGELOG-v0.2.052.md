# SOUPIR: The Bastion — v0.2.052

**Baseline:** official v0.2.051. **Scope:** quality gates, reproducible benchmarks and test-utility corrections. This is not a content patch or a performance optimization.

## What changed

1. **Fixed the stale event-route audit.** `build/audit-event-routes.mjs` now follows the actual route `World Conversation UI -> ConversationProviders.observeRendered -> EventLedger.observeConversationResult`. It checks that the renderer and provider contain exactly one publication call each and that the relevant modules load in the right order. It rejects a newly introduced bypass instead of demanding the obsolete direct call in the UI.
2. **An architectural gate is mandatory for compilation.** `build/build-story.mjs` runs the route audit immediately after validating the manifest; a broken route fails the build. A separate reproducible `build/qa-gate-v052.mjs` includes manifest, routes, books, 66-track rights registry and new v052 runtime tests, with optional full 16-shard regression and isolated Chromium smoke.
3. **Strict QA languages, without changing in-game fallback.** The test-only `tests/qa-language-052.mjs` discovers runtime language definitions, selects the requested `en/fr/es/hu` explicitly and verifies an actually translated UI sentinel. Unsupported codes (including the previous `Francais` typo) fail hard, instead of silently running English. `narrative-social-audit-249.mjs` accepts `--language fr|en|es|hu` (default fr); the long-run bot also asserts its French locale.
4. **Nine targeted regression assertions** cover all four languages, unknown-language rejection, non-publication of previews, actual single post-render ledger delivery and documented version/history contracts. They bring the logical Node test count from 1,779 to 1,788.
5. **Reference survival fixtures:** `narrative-long-audit-248.mjs` optionally exports genuine time-progression snapshots at the beginning of J30 and J90 for one predetermined easy/established 90-day test-player strategy; `tests/replay-reference-052.mjs` rehydrates and advances those fixtures in the Node game runtime. They are **not native SugarCube save slots**, nor human-played campaigns. The output includes a state SHA-256 checksum.
6. **Eight mock-storage slots exercised:** the isolated Chromium smoke now fills and reloads all eight actual SugarCube slot entries with different state markers. This verifies their in-memory serialization and isolation, not disk-backed persistence or browser quotas.
7. **Current documentation updated:** 384 entries in the recent EventLedger ring, exact `processedPacked` IDs, the conditional expiry policy and the shared post-render conversation path. Historic version-specific changelogs remain untouched.

## Explicit nonchanges

- No rewrites of SugarCube or its save engine, no change to the game logic or the social/event rules, no changes to the population, economy, quests, relations, stories, original books, images or OGG bytes.
- No claim that F5 under a real HTTP origin, eight full save slots, Android or human editorial checks passed; these require separate certification.
- No change to save-format version or compatibility policy. The only runtime code edit to the 410 JS modules is an obsolete comment changed from 640 to 384; version identity is bumped to 0.2.052.

## Reproduce

```sh
node src/build/qa-gate-v052.mjs --report qa/qa-gate-summary.json
node src/build/qa-gate-v052.mjs --full --html build/SoupirTheBastion.html --report qa/complete-gate.json
node src/tests/narrative-social-audit-249.mjs --days 12 --cohort qa052 --language fr
node src/tests/narrative-long-audit-248.mjs --days 90 --difficulty easy --profile established --runs 1 --cohort qa052-reference --reference-dir qa/reference
node src/tests/replay-reference-052.mjs --reference-dir qa/reference
node src/tests/browser-save-reload.mjs --html build/SoupirTheBastion.html --expect-version 0.2.052
```

The full build needs Tweego 2.1.1 and its SugarCube 2 format, supplied **outside** the `src/` archive. Browser smoke uses `about:blank` + DOM injection + mock storage; persistent-origin F5 requires Chromium allowed to navigate to localhost. Keep the results separated in QA reports.
