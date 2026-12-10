# Verification of v0.1.244

- Manifest/JS validator: passed, 362 modules, 13 standard districts, 57 runtime assets, no duplicates or missing modules.
- Full Tweego 2.1.1 build (development): passed, story HTML generated from v244 source.
- Node regression (before the two final integration tests were added): 1,112/1,112 passed, 16 disjoint sharded executions, 0 failures. The run was split into groups and was not one uninterrupted process. The only game-code adjustment during the run was an additional stale-handler guard in the newly authored public-scene module; its targeted tests passed afterward.
- New v244 tests on the resulting game code after addition of final integration assertions: 14/14 passed. These include an actual pending-event open and real extortion event resolution path, not just isolated notebook functions.
- v244 full suite now contains 1,114 tests. Do not present this as 1,114/1,114 from a single uninterrupted run; the full 1,112 run preceded the two added tests.
- Tested: all four language text keys, unchanged 5% value, private/minor/co-location filters, no secret event auto-reveal, single action and persistence after save-clone, debt provenance, gang-held notebook, win/loss rolls, full bag, read/document vs proof, participant's rendered testimony, sale and reload, and integrated event registry / fight routes.
- Chromium end-to-end user journey is not established by the Node suite; any separate browser attempt must be reported separately.
- Not measured yet: comparison over the reference 4 x 60-day worlds, human 45-day discovery frequency, actual incidence rate of the notebook and public scenes in ordinary play. Planned for v245 review.

## Chromium smoke (development build)
- Ran `browser-smoke-isolated.mjs` with Chromium using file-URL compiled HTML injection.
- Passed the opening library/catalogue and French chapter rendering, plus live district language checks.
- Stopped on an inherited scripted gift-conversation step: the test did not reach the gift-quality choice after opening a conversation. The new v244 public-social scene and extortion notebook were not exercised by this smoke route.
- Therefore the **full** Chromium smoke test and HTTP-origin save/reload are NOT declared successful for v244.
