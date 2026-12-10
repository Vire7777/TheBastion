# SOUPIR: The Bastion -- v0.3.19 result-dialogue coverage (official v0.3.19)

## Provenance

Source: complete official v0.3.18 source archive. No earlier source baseline was used. In-place gameplay state and balancing are preserved; there are no changes to the three books or four-language narrative strings.

## Requirement

Every narrative passage or result originating from a player button should be visible in an acknowledged modal, even when the action navigates or starts an event. The player dismisses the action result(s) before an ambient event may appear. This includes the narrative that introduces a district on user-initiated travel, not just a reward or success/failure feedback string.

Persistent dashboards, current inventories, permanent warnings, unprompted initial-load text and interactive conversations already inside their own modals are not silently converted.

## Implementation

- `javascript/10-core/15-district-ui.js`: new `queueNarration319` and `captureArrival319`, tied to `:passagedisplay`, detect the direct district introduction after a player click. Extract and snapshot its complete narrative before it can be replaced by passage refresh, hide the now-duplicated inline block, and queue the text as an independent dialogue.
- An action's ordinary result is queued BEFORE any destination narrative from the same click; deferred events are released only when the last queued dialogue is acknowledged.
- A stable token prevents repeated modal openings on a same-passage refresh. The staged infirmary sequence remains eligible to display new text following explicit stage changes.
- Native inventory and learning buttons have the same pre/post action snapshot as shared district action buttons; inventory/learning result renderers hide outcome text already queued for a modal.
- `javascript/45-central-square/69-market-stalls-109.js`: clicking Browse the stalls now queues the discovery report rather than printing it beside the stall buttons. No fabricated event-ledger discovery record is created.
- An arrival description is a display-only result, not a new gameplay action and not a new EventLedger historical fact. No time, tokens, skill checks, NPC reactions or saved location is re-applied upon modal dismissal.

## Direct verification (current sources)

- Tweego 2.1.1 commercial-rights preflight and SugarCube build: PASS, twice with identical HTML SHA-256.
- JavaScript manifest/syntax: 563 modules, zero syntax errors, 103/103 runtime assets.
- i18n: 12,992 translation keys x 4 languages = 51,968 values PASS.
- Chromium isolated action319: all 13 official districts traversed through a click; every available intro hidden from passage and queued in a modal; no lost results when multiple results are queued. The 13-location content matrix stubs expensive save commits so that it tests dialog order rather than save throughput; the casino/action318 and normal gameplay code paths retain their normal persistence. Lower Bar nested venue, market browse, forge arrival, inventory consumption, learning result and event acknowledgement sequence PASS.
- Chromium action318: final casino wager, event delay, normal district result, art scavenge and preservation across navigation PASS.
- Chromium ui317: infirmary exit and mobile touch-X for expedition and center PASS.
- Targeted Node regression filter: 90/90 PASS.
- Complete Node regression: 16/16 shards completed in the final release verification, 2,883 PASS and 0 FAIL. Earlier candidate QA had covered only 4/16 shards; the official QA package contains the complete log set.

## Known limits and follow-up

- Official release after the complete 16-shard run. Physical Android / restored-community-save smoke remains untested. The 13 main district arrival descriptions are explicitly exercised, but a unique dialogue sequence hidden behind late-game eligibility may still require a new focused test.
- Results already shown within their own dedicated game modals remain modals; no unnecessary second result box is created merely to restyle those scenes.
- If a community user can reproduce a remaining inline button-result text, report passage, button label, version, and the exact text; add that route to the browser test before promoting the next official release.
