# SOUPIR: The Bastion - QA v0.2.001

## Executed on the final game source

- Node.js 22.16.0, Tweego 2.1.1, Chromium CDP isolated HTML injection.
- JavaScript manifest and static validation: PASSED, 368 modules, 57 runtime assets, no syntax/manifest violations.
- Book library validation: PASSED (3 English novels, 44 chapters, 3 PNG covers, 6 author references).
- Full SugarCube 2.30 Tweego HTML compilation: PASSED; deterministic JS bundle written.
- Focused Node tests for Burner populations, diplomatic tributes and Expedition Yard: 20/20 PASSED, including 13 demographic tests.
- Chromium targeted v248 regression suite reused with expected version 0.2.001: PASSED (real clicked dialog, double click, modals, isolated save restoration).
- Chromium general smoke on the compiled v0.2.001 HTML: PASSED (library, languages, navigation, economy, investigations, Burner tribute UI, inventory, mobile, saves).
- Real world-time-hook demographic audit, 28 complete days, seed `burner201-W1`: 4 Lists, 28 people taken (12 children, 6 adolescents, 10 adults), 8 families arriving (21 people), zero cohort-bound errors, no missing mentors, no duplicate identity flags.
- Test verifies that no future-week names exist before announcement, that the posted names survive a save, and that migration clears old unread advance plans.

## Limitations

- The full 1,188-test Node suite has not been re-run exhaustively on this patch; only the selected 20 tests have been completed. Do not describe the full suite as passed.
- The demographic audit uses real world-time hooks, not 28 days of human clicks in Chromium.
- No 60- or 120-day run was completed for this patch.
- Chromium isolated storage is not a native HTTP F5/localStorage persistence test. No APK build or device test.
- In old v0.2.000 saves, legacy hidden `EventLedger` records may remain as inert historical data; no new records are created, and unread future selections are not honored.
- Audio commercial rights remain subject to the outstanding issues already documented in v0.2.000.
