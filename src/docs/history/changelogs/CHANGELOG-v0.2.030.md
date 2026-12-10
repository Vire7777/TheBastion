# SOUPIR: The Bastion — v0.2.030

## Causal discovery and delayed institutional consequence audit

**Base:** v0.2.029. This is a development source release. No migration of older development saves is required.

- Fixed a real premature knowledge path in `ResidentEchoes`: `prepare()` and `passing()` do not consume the passive budget, record a rumour, disclose a resident or teach a deed. `commitRendered()` accepts only an actually connected, identical line from a currently eligible published rumour in the correct place and day. A cancelled, detached, altered, expired or forged line teaches nothing. A second observation is idempotent. `renderDistrict()` commits after insertion; voluntary inquiry commits from the displayed modal callback.
- `NPCContinuity.ask()` now stages a causal first-hand story without disclosing its protagonist, the other participant's name or EventLedger perceptions. The existing `ConversationProviders.observeRendered()` notifies `NPCContinuity.observeDisplayed()` only for the actual speaker and words. No separate knowledge engine was added.
- `NPCContinuity.schedule()` requires a persisted upheld Council report in `EventLedger` for any `playerSanction`. It checks source, event type, explicit choice/outcome, case reference, the real pair of adults and the absence of an existing queue item. A fabricated or dismissed verdict is ineligible; the existing continuation queue remains the only scheduler.
- Updated historical tests, the long-run social-choice audit bot and the resident echoes Chromium test to respect the visible-words contract rather than calling obsolete `ResidentEchoes.hear()` or assuming preparation grants knowledge. Updated the old narrative destinies developer script to call the shared social producer instead of its removed individual tick.
- Added 24 targeted test cases for false knowledge, invalid display, speaker identity, forged verdicts, save/reload of social state, delayed expiry and adult/youth shared-engine invariants. No new runtime JavaScript module, persistent state root, event ledger, social population or narrative policy.

## Validation contract

The v0.2.030 QA report distinguishes complete suite execution, deterministic world-state comparisons, player-active simulations, isolated browser checks and real HTTP F5 persistence. Browser tests based on injected HTML cannot certify actual HTTP reload, native browser localStorage or Android.

No unrelated candidate code duplication was removed merely because of syntactic similarity; `rumourState`, the `NPCContinuity` pending queue, and the youth episode state retain distinct responsibilities.
