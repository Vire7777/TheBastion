# v0.2.056 QA reproduction

Use a complete `src` extraction from `SOUPIR_The_Bastion_src_v0.2.056.zip`.

```sh
node src/build/validate-javascript.mjs
node src/build/audit-event-routes.mjs
TEST_FILTER='ongoing stories 056|living stories:|audit H4|story coverage 246' node src/tests/run-tests.mjs
TEST_FILTER='living|context event|contextual|retention|narrative experience|public' node src/tests/run-tests.mjs
TWEEGO_BIN=/path/tweego TWEGO_PATH=/path/storyformats node src/build/build-story.mjs --output /path/SoupirTheBastion.html
CHROMIUM_BIN=/usr/bin/chromium node src/tests/browser-living-stories.mjs /path/SoupirTheBastion.html /path/qa/browser-living --isolated
node src/tests/audit-context-stories-100d.mjs --seed A --days 100 --profile random-route --out result.json
node src/tests/audit-context-stories-100d.mjs --seed A --days 100 --profile follow-up --ongoing-weight 10 --out result-follow-up.json
```

The baseline (v055) run must use the exact supplemental `audit-context-stories-100d-follow-up.mjs` shipped in the separate QA ZIP, copied to `src/tests/` of the v055 source extraction. Run with `--profile follow-up` and matching seeds A–D.

The full 1,841-test suite did not complete; logs of the three successful shards and the partial stalled fourth shard are preserved. The browser flow uses isolated `about:blank`, mock storage and media substitution. It is not a native F5 or Android certification.

The audit route follows next-stage locations more often, never teleports NPCs or changes the story requirements. A scripted Node choice is not a physical browser click; the separate Chromium story test verifies a physical click.
