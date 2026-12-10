# Narrative QA — v0.2.020

Run from `src/`:

```
TEST_FILTER='v020 witness trails' node tests/run-tests.mjs
node tests/narrative-player-path-020.mjs --seed v018-player-route-A --days 60 --policy curious --output route-A.json
node tests/narrative-player-path-020.mjs --seed v018-player-route-B --days 60 --policy curious --output route-B.json
```

The player-path observer receives hints and leads only after they appear in a conversation response. A newly remembered destination changes subsequent visits, but it does not move or spawn characters. Only visible residents are eligible to be talked to. The guided full two-witness check at the end of the simulation is reported *separately* and must never be included in spontaneous discovery statistics.

Targeted tests cover no lead without firsthand testimony; rumour rejection; preview rejection; exact DOM commit; a real historical location instead of live GPS; optional follow-up from the second participant; an old :begin testimony surviving resolution; no encounter with an absent resident; JSON persistence; expiry; four consistent voices; and all four translation tables.

Run the full test suite in slices if needed: `TEST_START=0 TEST_LIMIT=20 node tests/run-tests.mjs`, continuing until every test index has been covered without duplicate or omission. An isolated Chromium smoke is separate from a true F5 refresh.
