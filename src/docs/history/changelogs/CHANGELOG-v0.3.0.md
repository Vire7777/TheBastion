# SOUPIR: The Bastion — v0.3.0

## Origin and versioning

- Promoted the Council-editorial candidate previously built internally as 0.2.179 to release version **0.3.0**. This is a version-number promotion of that candidate, **not** the separate rejected 0.2.179 ordinary-NPC-dialogue candidate.
- The upstream gameplay and content baseline is the complete source archive v0.2.178, with the Council-editorial candidate's 37 existing narrative keys translated into FR, EN, ES, HU (148 values), plus the narrative writing charter. The underworld and the earlier story passes are retained unchanged.
- `src/version.json` is the sole game version declaration. Its values are now `0.3.0`; save-state schema, world rules and mechanics have not been changed by this release-version promotion.

## Changes since the public v0.2.128 development update

- Repeatable fifteen-minute rummaging in eligible districts and Expedition Yard, corrected maps, inspection availability, action-feedback handling, artist collective and consignment improvements.
- Continued work on the artists' shared material reserve and two existing-world investigations involving missing materials and artworks.
- Save-delete protection, interface and localisation consistency fixes.
- Major literary revisions for the 50 existing persistent Living Stories (119 scenes, 305 choices; full editorial coverage of 432 TEXT/RESULT records), contextual-event reviews (104 registered types; further targeted passes on 46 priority types), the criminal underworld and the Council.
- Four-language text consistency. Detailed player-facing account in `src/docs/current/DEVLOG-v0.3.0-en.md`.

## Verification boundaries

- Prior Council-editorial candidate: 217/217 targeted Node tests, 4/4 targeted Chromium journeys, translation audit 51,508 values and 563 valid JS modules, Tweego compilation PASS.
- v0.3.0 promotion requires rebuilt HTML version checks, targeted tests and source-byte comparison before release. These results are reported externally in the v0.3.0 release QA report.
- The 2,852-test complete suite, all narrative choices individually in a browser, native F5 reload and physical Android have not been certified in this release.
