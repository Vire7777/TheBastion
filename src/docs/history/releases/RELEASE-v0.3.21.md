# SOUPIR: The Bastion — v0.3.21 (candidate)

**Baseline:** complete official v0.3.20 source ZIP (SHA-256
`308487bb3e8d0a3cd3b741c6fe7000d1a372dc3f312ba84f60b2d38fc24a3382`).

## What changes

District introductions belong to their pages, even after navigation by the map or
another button. The v0.3.19 `:passagedisplay` interception that hid introductions
and queued their content as modals is removed. Re-entering or refreshing a district
keeps the description inline without adding a pop-up.

Actual user action outcomes (inspect, explore, bargain, play, use inventory, etc.)
continue to open action-result dialogs. Deferred ambient events still wait until
acknowledgement. No action, token transfer or event is replayed on acknowledgement.

Older v0.3.19/20 saves are migrated: only queued entries with a source beginning
`Arrival319` are removed. Real queued results, including casino winnings, and
queue ordering and serial numbers are preserved.

Code: `src/javascript/10-core/15-district-ui.js`; updated tests:
`src/tests/browser-smoke-isolated.mjs` and
`src/tests/regressions/arrival-description-inline-v0321.mjs`.

No narrative wording, district balancing or gameplay rules changed.

## Tests actually completed

- Tweego 2.1.1/SugarCube build and commercial-audio preflight: PASS.
- 563 JavaScript modules, 103 referenced assets and 68 audio licences: PASS.
- Four focused Chromium suites (`action319`, `upper320`, `action318`, `ui317`): PASS.
- All thirteen district descriptions inline after navigation: PASS.
- Action-result and deferred-event modal ordering: PASS.
- Old-save arrival queue migration and previous stale-result regression: PASS.
- Full i18n audit: 51,968 values across 4 languages: PASS.
- Node suite: first four of 16 shards PASS (724/724), with two extra v320
  tests PASS. **Twelve shards not certified** (time limit of execution).
- Physical Android and actual player-save round trips: not tested.

**Status: candidate.** The official v0.3.20 release remains intact until the
remaining regression suite and device checks are completed.
