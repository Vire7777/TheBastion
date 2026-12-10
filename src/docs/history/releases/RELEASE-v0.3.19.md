# SOUPIR: The Bastion — v0.3.19 (official release)

**Release date:** 19 November 2026. **Baseline:** complete official source v0.3.18. **Source status:** official v0.3.19; no candidate suffix. The gameplay files and balancing are unchanged from the verified v0.3.19 candidate.

## Narrated button results

- Button-triggered district and venue arrivals open acknowledged narrative result dialogues instead of placing the outcome inline in the destination page.
- When one action produces several messages, the action result is shown first, followed by the arrival narrative, followed by any eligible ambient event **after acknowledgement**. Game actions are not replayed and tokens/time are not duplicated.
- Browse-the-stalls discovery, native inventory consumption and learning outcomes also use this dialogue flow.
- An unprompted first-load description, fixed status panels, inventories, persistent warnings, and existing interactive dialogue modals retain their appropriate in-page or interactive presentations.
- Repeat renders of the same passage do not duplicate the narrated arrival.

## Release validation

- Fresh Tweego 2.1.1 / SugarCube compilation: PASS, with byte-for-byte HTML equivalence to the candidate build (SHA-256 `31ca1d3ebfdc48e9806675a0605de0fa7f1b7eb7ffb68cd45ba68afd3d2eecda`).
- Commercial audio rights preflight: PASS (68 documented licences, no unresolved entries).
- JavaScript validation: PASS (563 modules, 103 runtime assets, zero syntax errors).
- Node suite: 16/16 shards, **2,883/2,883 PASS**; independent official verification logs included in QA package.
- Chromium: 13/13 standard district arrival paths and targeted results for forge, market, lower venue, inventory, learning and ambient-event order PASS; original casino wager and mobile close-button smoke also included.
- Four-language i18n full validation: 12,992 keys x 4 = 51,968 values PASS.
- Full ZIP integrity, manifest SHA-256 and rebuild kit verification are part of the official release package.

## Scope and limits

The full automated regression suite is certified for this release, but it does not prove every rare late-game player-button branch or every device-specific interaction. Physical Android/WebView and restored community saves were **not** exercised. Those remain follow-up community QA, not blockers for the official development baseline.

## Distribution

Official archives: `SOUPIR_The_Bastion_src_v0.3.19.zip`, `SOUPIR_The_Bastion_jouable_v0.3.19.zip`, `SOUPIR_The_Bastion_test_kit_v0.3.19.zip`, `SOUPIR_The_Bastion_QA_v0.3.19.zip` and the SHA-256 manifest.
