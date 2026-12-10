# QA instructions — Burner human quotas v0.2.010

Reproduce focused test checks from `src/`:

```bash
TEST_FILTER='v010 Burner quotas' node tests/run-tests.mjs
```

Run all regressions without parallelism if necessary:

```bash
node tests/run-tests.mjs
```

Or split into 16 independent shards, checking **all their exit codes**:

```bash
for i in $(seq 0 15); do TEST_SHARD_COUNT=16 TEST_SHARD_INDEX=$i node tests/run-tests.mjs || exit 1; done
```

Verify syntax and resource manifest:

```bash
node build/validate-javascript.mjs
```

Example of a live 180-day daily-time hook simulation:

```bash
node tests/burner-quotas-long-audit-210.mjs --days 180 --initial-tension 85 --seed v010-hostile-180 --output /tmp/hostile-180.json
```

The long audit validates population cohort bounds, remaining professions, List sizes, real named captives, and shortfalls. Human demands and delivered residents must be reported separately. It does **not** perform real Chromium click sequences, persistent F5 reload, or Android WebView performance profiling.

Compile with Tweego 2.1.1 using `node build/build-story.mjs --tweego /path/to/tweego --storyformats /path/to/storyformats` then run `node tests/browser-smoke-isolated.mjs --html /path/to/compiled.html --expect-version 0.2.010` to repeat the isolated headless Chromium smoke. The separate prior audit's legacy Cendriers and audio-license observations are unmodified.
