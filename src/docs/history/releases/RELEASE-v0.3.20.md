# SOUPIR: The Bastion — v0.3.20

**Date:** 19 November 2026. **Base:** official complete source v0.3.19.

## Corrective change: only the current action belongs in the result window

A player inspecting a residence in the Upper District could receive four unrelated result messages, including an earlier gang assignment, a casino win and water consumption. The cause was an identity comparison in `setup.ActionResults.captureChanged`: `snapshot()` kept references to result objects. SugarCube cloned the active state during passage redraw/navigation, so every previous result obtained a new object identity and was wrongly treated as a fresh outcome.

`setup.ActionResults.resultSignature320` now compares serializable result contents rather than object identities. Cosmetic modal markers and event ledger metadata are ignored. Newly generated identical outcomes remain supported through the direct `EventLedger.prepareResult -> ActionResults.note()` path. The result and deferred-event acknowledgement sequence is otherwise unchanged; no token transaction or action is repeated on closing a modal.

## Upper District: four finite observations

The four 30-minute Upper Lanes observations are now one-time discoveries: walk the upper lanes, inspect residences, observe servants' routes and inspect the private cistern. After a successful action its button disappears; the flag persists in old and new saves and guards against clicking a stale cached button. If an activity is interrupted, the button remains available. These four actions formerly returned a randomized atmospheric description and advanced time; no quest, job or permanent reward is attached to repeated uses. The district's jobs, gambling, housing, and other repeatable activities are unaffected.

## QA and caveats

- New regression: a cloned state containing stale gang, gaming and water outcomes must queue only the result of the current inspection.
- New regression: one-time actions, no second time charge, old-save initialization, state cloning and interrupted exploration.
- Real Chromium: click `Inspect the residences`, verify exactly one message, verify only the used button vanishes, and the modal closes without a queued leftover.
- Existing Chromium smoke: v0.3.17 mobile UI; v0.3.18 casino/deferred events; v0.3.19 arrival/results.

See `RAPPORT_BUG_RESULTATS_HAUTS_QUARTIERS_v0.3.20.md` for the final certification results and SHA-256 manifest for the immutable ZIP artifacts. No physical Android hardware or actual community save was used.
