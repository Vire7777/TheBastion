# QA v0.2.052 — Test-only patch

- Targeted contracts: `TEST_FILTER='v052 quality gate' node src/tests/run-tests.mjs`
- Four-locale social simulation: `node src/tests/narrative-social-audit-249.mjs --days 12 --cohort qa052 --language hu`, use `en/fr/es/hu` and compare actual rendered quotes, not just successful completion.
- Action-driven 90-day reference (easy/established, deterministic): `node src/tests/narrative-long-audit-248.mjs --days 90 --difficulty easy --profile established --runs 1 --cohort qa052-reference --reference-dir qa/reference`.
- Replay the two checkpoint JSON files: `node src/tests/replay-reference-052.mjs --reference-dir qa/reference`.
- Full build: `node src/build/build-story.mjs --tweego /path/to/tweego --storyformats /path/to/storyformats --output build/SoupirTheBastion.html`.
- Browser smoke: `node src/tests/browser-smoke-isolated.mjs --html build/SoupirTheBastion.html --expect-version 0.2.052`.
- Native F5: `node src/tests/browser-save-reload.mjs --html build/SoupirTheBastion.html --expect-version 0.2.052 --report qa/native-http.json`. The native test must report failure, not pass, if the origin is policy-blocked. The isolated smoke separately saves and reloads eight different slots using mock storage.

**Unresolved:** real eight-slot save stress, Android/WebView, physical audio,
and editorial review by native speakers. These are acceptance gates for a
future public beta, not verified guarantees of v0.2.052.
