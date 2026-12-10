# QA — SOUPIR: The Bastion v0.2.007

## Build

- JS modules: 370. Runtime assets: 57. No new media added.
- JS validation and Tweego 2.1.1 compilation succeeded; see `qa/build-final-007.log`.
- Compiled HTML is a build artefact for testing, **not** included in the full-source ZIP.

## Tests and reproducibility

Run from `src/`:

```sh
node tests/run-tests.mjs
TEST_FILTER='v007 audit' node tests/run-tests.mjs
TEST_FILTER='biography|burner|story objects' node tests/run-tests.mjs
node tests/demography-long-audit-002.mjs --days 180 --seed audit007-A --output ../qa/demography-180-A.json
node tests/family-deep-audit-007.mjs 180 family007-C
node tests/browser-smoke-isolated.mjs --html ../build/SoupirTheBastion.html --expect-version 0.2.007
```

- The 180-day demographic audit is a **real daily world-hook simulation** with independent age cohorts, mentor availability and permanent loss checks. It is not a 180-day human playthrough.
- The separate kinship long audit asserts for all surviving bereaved residents that direct parent grief is founded on a recorded `parent` link and that an abducted child does not acquire arbitrary parents. It also records maximum household sizes and weekly warnings.
- Targeted tests include ordinary grief/rumour discovery, maternal plush recollections, interrupted Living Story witnesses, named captive rescue, and show-versus-preview knowledge boundaries.
- Chromium isolated smoke tests the **compiled HTML and game interactions** but is not an HTTP/F5 native-storage certification. The previous independent Claude audit certified F5 HTTP for v0.2.006; this edition has not been certified on a physical Android WebView.

## QA outcomes

Results recorded with the package in the separate QA ZIP. Full historical suite and separate family simulation must be marked as complete **only** when their terminal result is available, not from an initial passing subset.

## Save-policy decision

This unreleased game's development process does not require backward or forward save compatibility between evolving versions. This permits prioritising world integrity without adding a legacy-format write path. Corrupted-storage resilience and Android testing remain distinct concerns, not equivalent to cross-version compatibility.

## Observed results from this package

| Test | Outcome |
|---|---|
| v007 targeted regression suite | **9/9 passed** (`qa/tests-007.log`) |
| Narrative and historical bugfix retest | **45/45 passed** (`qa/retest-bugfixes-007.log`) |
| Fresh 180-day demographic world, seed `audit007-A` | Completed; no errors; 152 taken, 153 arrivals, 181 living, 50 immigrant families, no missing essential jobs (`qa/demography-180-A.json`) |
| Independent fresh 180-day kinship world, seed `family007-C` | Completed; **0 false parents or unsupported grieving links**; highest active familyId household size 10, falling to 4 at J180 (`qa/family-deep-180-007.json`) |
| Compiled-browser isolated smoke | Passed, version `0.2.007`, desktop/mobile and save paths (`qa/browser-smoke-isolated-final-007.log`) |
| Full in-order Node regression run before deterministic timer adjustment | 1221/1222 passed, 1 pre-existing asynchronous-order false failure in `biography-crossings-248`; all other cases passed (`qa/node-full-final-007.log`) |
| The isolated deterministic regression after timer adjustment | 1/1 passed (`qa/test-timer-007.log`) |

The smoke is **not** an HTTP-native F5 or an Android physical-device certification. No source change was made to the save codec. The legacy single-container save corruption scenario is a separate known hardening task, not a cross-version save promise.
