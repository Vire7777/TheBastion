# Validation v0.3.64 CANDIDAT

## Executed

- Canonical build with Tweego 2.1.1 + SugarCube, commercial audio preflight: 68/68 audio records, 576 JavaScript modules, 1,436 declared ordering dependencies, 117 staged runtime assets. No manifest/route errors.
- Full primary i18n audit: 52,880 values (13,220 keys x 4 languages). Field adapter has its own localized labels, separate from that count.
- General test selection: 74/74 from 2,921 tests, including legacy expedition resolver, calendar, needs, crew, diplomacy and yard. Two existing tests explicitly simulate a legacy in-flight save by removing the new field checkpoint. Full suite not executed on this version.
- New `tests/regressions/expedition-field-364.mjs`: all eight official manifest paths; real roster and risk; deterministic in-flight replay and pending dialogue; real return, elapsed time, protected needs, salary exactly once, actual NPC injury and trust; map alias and visitation restoration; legacy continuation; real release of seven named captives from their original List; no pay/loot for immediate withdrawal. The eight traversal cases force successful canonical rolls for path coverage (not a success-rate benchmark).
- Replayed v0.3.62 regression: 26 scenes, 79 choices, 1,216 text comparisons, 379 injected-outcome branches, 1,600 generated maps, 1,600 seeded completed convoy simulations. Replayed v0.3.63 regression: 416 localized lines and 80 paired convoy simulations proving dialogue does not alter mechanical RNG or TEST campaign state.
- Actual headless Chromium official convoy fixture: clicked departure from Yard, four genuine resident crew IDs, dialogue click, duplicate rejection, slot save/load with exact checkpoint and reopened expedition, Burner requisition choice (75% delivered), one return report, 16 tokens, 1,110 minutes, duplicate completion rejected. No runtime exceptions on final passing run. Canonical success is injected to stabilize this QA route. The browser harness uses in-memory storage and replaces large non-convoy assets with placeholders; this does not certify real disk-backed saves after browser restart or every visual asset. It tests one live official convoy route, not every official browser mission.

## Not certified

All 2,921 general regressions, long-run balance of the new official timings and rewards, real browser restart/F5 persistence on an ordinary origin, physical Android devices, and every live browser route remain uncertified. Existing professional benchmarks still model the former fixed-stage player expedition; their expedition results need a new driver before they are interpreted. The candidate is not a final release. The return timing and skill-at-departure policy should be tuned after actual player feedback. Source assets and literary content are unchanged.

## Build

Final compiled HTML SHA-256 `ab5402f9a85bdcd0e69cc4c737dfe5cb58f5a332de3b621fe0bdf283583ae7c7`.
Final JavaScript bundle SHA-256 `10ee3174e6d8b66e321abd85de873e7736db5f762b26e03c8c901cca28e88859`.
