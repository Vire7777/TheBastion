# Verification record - v0.1.245

## Completed on the final source

1. `node src/build/validate-javascript.mjs`: PASS, 363 JavaScript modules, 57 required runtime assets, no syntax, missing-module, duplicate-symbol or translation-key errors.
2. Full Tweego 2.1.1 build: PASS, HTML story generated from this v245 `src/`, 57 assets staged.
3. Node regression: **1,131 passed, 0 failed**, with *no overlapping tests*, over 16 disjoint test shards further subdivided into three slices each (48 independent executions). This is **not** one uninterrupted test process. All 48 status files and complete logs are under `/mnt/data/bastion_v245_work/tests245/final/` in this build session.
4. v245-specific test suite: 17 checks within that full regression. They cover the required real debt/leverage source, four languages, no minors in intimate/coercion routes, preview versus displayed knowledge, end-of-conversation/normal-topic requests, low-trust urgency, named victim testimony supporting a Council case, no public rumour created from private speech, real money transfers, no repeated decisions after save cloning, memory only marked heard after display, and unchanged public 5-percent RNG.
5. Targeted compiled-game Chromium/CDP test `src/tests/browser-private-245.mjs`: PASS. A real modal is opened; the NPC intercepts Leave, offers staged private testimony, names the responsible adult only after rendered dialogue, and unlocks Council questioning without registering a false public rumour. Compiled HTML is injected into Chromium using a file/blank-document workflow because the container's browser blocks localhost HTTP.
6. v245 historical project tests (all earlier `src/tests` suites) are included in the 1,131 tests.

## NOT claimed as validated

- The full scripted Chromium smoke route is not completed by the targeted browser run; the inherited gift-conversation click-timing scenario previously stopped the general smoke test.
- The compiled story's actual save/reload and force-close recovery on a reachable HTTP origin are not validated in this run (browser denies local HTTP).
- Neither an ordinary-human browser playthrough over 45 days nor Claude's 4 x 60-day fully timed survival simulations were run here.
- Actual frequencies of private pleas, rumor coverage and Council complaints under normal player behavior remain to be measured by Claude.

## Constraints for the audit

Use the same 4 reference seeds and survival/autonomy instrumentation as the v240/v241 comparison, capturing events **at emission time**, not merely those retained at day 60. In the browser, count only lines actually rendered, not eligible previews or knowledge inserted directly through the ledger. Check 45-day newcomer-playthrough medians, passive versus curious player, persistent save/load, accidental exposure of private abuse, and real NPC consequences.
