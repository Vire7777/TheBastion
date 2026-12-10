# v0.3.17 — reconciliation of old editorial snapshots

The original v0.2.044 and v0.2.045 approved text snapshots remain untouched.
After many subsequent literary rewrites, their *literal* strings no longer
represent the official v0.3.16 localized story, even though the scene, key and
placeholder contracts survive.

The two overlays in this directory list the exact strings recognized by the
v0.3.17 test harness, rather than downgrading the game to v0.2-era text:

- `dialogue-overrides-044.json`: {key: {lang: currently approved full string}}.
- `dialogue-overrides-045.json`: idem, including the expanded Hungarian
  `everyday.contest.result.win` sentence in this release.

The original test suites still verify the original snapshot key counts,
required language coverage and, where relevant, the interpolation contracts.
The overlays are **not a literary quality certification**; they explicitly
reconcile long-lived snapshots with the currently delivered source. Any future
narrative rewrite must update its corresponding reviewed overlay, with real
placeholder and source-consistency checks; do not silently regenerate it to
make a failing test pass.

The other v0.3.17 corrections (Hungarian/Spanish localized prose, and
canonical species and place names) are recorded in `REPRISE-v0.3.17.md`.
