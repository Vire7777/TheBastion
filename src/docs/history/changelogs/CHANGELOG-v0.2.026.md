# SOUPIR: The Bastion — v0.2.026

**Base:** v0.2.025. **Goal:** remove compatibility-only branches and hardcoded adult/youth routing from the single SocialFabric021 architecture. No third social engine, no hidden population, no duplicated EventLedger.

## Runtime convergence

- Delete `NPCAutonomy.onTimeStep` and `YouthLives209.tick`. All active WorldTimeHooks already call `SocialFabric021.runProducer` at the historical priority slots 23 and 18, respectively. Migrate all test and audit entry points directly to this public common method.
- Add a `source` and two explicit policy callbacks to each registered story producer: `acceptParticipants(actor,target)` and `rumourPerception(candidate,record)`. Youth additionally supplies `allowUnlistedSubject(record,other)` for a **verified** disappearance caused by the Burners.
- Make `SocialFabric021.hearRumour` and `observeAccount` dispatch via the registered policy instead of source-specific if/else age checks. Unknown sources and duplicate source registrations are rejected. All provenance and rendered-dialogue requirements remain in the common core.
- Have the existing `Rumours.recordKnowledge` query the common registry instead of maintaining an adult/youth source list.
- Remove pre-v0.2.025 standalone save-root migration and its duplicate state lookup. In development, stale `npcAutonomy` / `youthLives209` sections are discarded, not carried into the shared root. v0.2.025 `socialFabric021` states remain readable. No compatibility with older dev saves is guaranteed.
- Keep distinct adult and youth narrative content policies: economics, peer disputes, follow-ups and age-appropriate dialogue. Preserve ordered execution relative to all other world systems.

## Testing

- Update old suites and audit scripts to call `SocialFabric021.runProducer` and assert the current development-save contract.
- Add 14 policy-convergence tests covering source registry invariants, duplicate/invalid policy defense, age eligibility, rumour provenance, source-specific perceptions, state/clone persistence and removal of obsolete entry points.
- Improve the isolated Chromium Council test harness with a transition guard between two witness interviews to address the intermittent v0.2.025 click race; no game Council logic changed.
- 60-day deterministic simulation parity with v0.2.025 is byte-for-byte identical (73 adult autonomous deeds, 28 youth episodes).
- Full tests: 1,424/1,424 successful across 69 shards, unique and complete. Static manifest, commercial Tweego build and isolated Chromium smoke passed.

## Boundaries / limitations

- The source-specific EventLedger `source` strings are retained, so old histories remain interpretable; these are event labels, not multiple engines.
- A normal Chromium HTTP-origin/F5 check is not certified in this environment. The isolated Chromium integration run uses injected HTML and mock browser storage; it is **not** a substitute for native F5. No Android APK test was performed.
- The two policy entry slots are intentionally at priorities 18 and 23. Collapsing them into one time-hook position would change world causality; instead both call the same coordinator.
