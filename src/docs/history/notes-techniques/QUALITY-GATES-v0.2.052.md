# v0.2.052 development QA contract

The audit rules are intentionally layered. A green test count is evidence of a
bounded scenario, not a declaration of a stable public beta.

| Gate | Tool | Required for dev release | What it establishes |
|---|---|---|---|
| Manifest/static | `build/validate-javascript.mjs` | yes | module order, syntax, assets, collision and state-access contracts |
| Event routing | `build/audit-event-routes.mjs` | yes, including all story builds | single shared post-render observer and known alternate result routes |
| Books/rights | `build/validate-book-library.mjs`, `build/check-audio-rights.mjs` | yes | tracked content and declared license register |
| Test runtime | `TEST_FILTER='v052 quality gate' node tests/run-tests.mjs` | yes | language and post-render exact-once contract |
| Whole Node suite | `TEST_SHARD_COUNT=16 TEST_SHARD_INDEX=N node tests/run-tests.mjs` for N=0..15 | yes for official release | project regressions (all tests exactly once) |
| Isolated Chromium | `tests/browser-smoke-isolated.mjs --html ... --expect-version 0.2.052` | yes for official playable | interactions with real compiled SugarCube, eight distinct manual slots using mocked origin/storage |
| Reference survival | `narrative-long-audit-248.mjs ... --reference-dir ...` | reference data for perf QA | action-based simulation that can be rehydrated in Node fixture |
| HTTP native F5 + 8 full slots | `tests/browser-save-reload.mjs`, then extended multi-slot manual/e2e | **pending platform certification** | actual storage, reload and quotas under a persistent origin |
| Android/WebView, editorial | separate hardware and human test protocols | **pending platform certification** | device behavior, touch, audio, natural dialogue |

## Accuracy rules

- An unrecognized QA locale is a **hard error**. The shipping game may continue
  to fall back to English for safety; QA cannot benefit from that fallback.
- EventLedger entries must only publish after visible text; a preview, a
  mismatched text or re-render must not register a new event.
- The 384-entry recent ring, archival facts, persistent IDs, undisclosed
  truths and known-to-player memories must not be silently lost.
- A 90-day `narrative-long-audit` simulation performs real game actions, time
  ticks and work/sleep/supplies, but its Node DOM and scripted player behavior
  are not equivalent to 90 days of human gameplay.
- The exported reference JSON contains `State.variables`; it is re-injectable
  **into the provided Node test harness**, but it is not the SugarCube native
  manual-save format. Never label it a tested native save.
- Browser smoke on `about:blank` with media placeholders is not evidence of
  localStorage, IndexedDB, network, F5, original audio or Android.
- Explicitly record blocked or flaky checks with their raw logs and never
  transform them into passing results by omission.

## Release commands

From the directory containing `src/`:

```sh
node src/build/qa-gate-v052.mjs --report qa/qa-gate-v052.json
node src/build/qa-gate-v052.mjs --full --html build/SoupirTheBastion.html --report qa/qa-gate-full-v052.json
```

The `--native` option is deliberately fail-closed when the browser policy
blocks localhost. Do not use it for CI gates in environments that prohibit it;
report the platform check as **not certified**, then run it on an eligible host.
`--full` runs 16 sequential regression shards; other orchestration can parallelize
exactly the same 16 slices with `TEST_SHARD_COUNT` / `TEST_SHARD_INDEX`.
