# QA continuity v0.2.060

## Required environment

Node.js 22, Chromium headless and the extracted `src` directory. Game bootstrap is the real SugarCube 2.30 HTML. To avoid enterprise localhost navigation policies, `browser-stories-060.mjs` loads the compiled HTML into `about:blank` using Chrome DevTools Protocol `Page.setDocumentContent`. WebStorage is simulated for this isolated browser check; it does not certify native F5 persistence.

## Tests

- `node src/build/validate-javascript.mjs`
- `node src/build/audit-event-routes.mjs`
- `TEST_FILTER='v009 youth|v021|v022|v025|v026|v028|v029|v030|v031|v037|v039|v041|v046|v048|v049|v054|v055|v056|v057|v059|v060' node src/tests/run-tests.mjs`
- `node src/tests/browser-stories-060.mjs --html ../playable/index.html --expect-version 0.2.060`
- `node src/tests/browser-stories-060-navigation.mjs --html ../playable/index.html --expect-version 0.2.060`
- `node src/tests/benchmark-survival-narrative-300d.mjs --days 12 --difficulty medium --profile established --social-style habitue --world v060-qa --out smoke.json`

## Limitations

The full 1,883-test Node suite, full expansive 100+ interaction Chromium smoke, HTTP F5 persistence, Android, and a six-world 300-day campaign are not covered by these selected runs. The longer smoke was launched but did not terminate before its execution timeout; this is not treated as a passing test.
