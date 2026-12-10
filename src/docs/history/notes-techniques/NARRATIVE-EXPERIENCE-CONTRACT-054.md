# v0.2.054 — Social truth, display boundary and narrative QA contract

## Observable behaviour

1. In a normal conversation with a living resident after the map is discovered, the listening question is available once per resident/day, independently of unobserved events. Young residents use a different, age-appropriate question and response pool.
2. Choosing it is a request, not a guarantee of disclosure. Tone/mood determine willingness to tell a factual account. With no eyewitness history (or refusal), a neutral line is returned with no new story record and no private knowledge; the same generic wording must be possible for an unwilling informed eyewitness.
3. A volunteered single episode is sourced through `NPCBiography248.stories` and `NPCBiography249.makeEpisodeResult`. When two distinct eligible threads exist, the same `NPCBiography248.makeCrossingResult` renders two first-person accounts with no invented causal link. The pre-existing normal-dialogue crossing mechanism still operates independently.
4. The `NPCBiography248` observer must verify the *visible exact text*, speaker alive, record date, actor inclusion and `npc:<id>` knowledge before teaching the player. The v249 observer is responsible for biography cooldown/memory. A repeat render must be exact-once. No alternate fact registry is introduced.
5. `recordConversation:false` on the new generic replies specifically prevents EventLedger from counting a refused invitation as a new event in the fiction. It must not suppress existing first-hand testimony `EventLedger.teach` nor touch social consequences or world RNG.
6. An already-known chapter allows a follow-up question without randomly disappearing. There may be no next chapter: offer visibility must not reveal one.
7. Historical v045 reference files are still immutable. Only the six v249 episode endings intentionally rewritten in v054 are allowed to differ in the strict editorial corpus comparison.

## Reproducibility

Run `node src/tests/run-tests.mjs` with `TEST_FILTER='v054 narrative'` for targeted contracts. Run all tests with 16 shards (no overlapping result directory writes). Compile through `node src/build/build-story.mjs --tweego ... --storyformats ...` (runs the JS validator + route audit).

Run `node src/tests/narrative-social-audit-249.mjs --days 35 --cohort V054-A --language fr --policy curious` then with `--policy listening-curious`, compare `storyAudit`. Avoid interpreting `rendered`, `knownEvents` or `knownStories` as *biographical* discoveries without inspecting the `topicCounts` and underlying event sources. The bot visits only two visibly available adults a day; it is not a statistically representative human playthrough.

Run `node src/tests/browser-smoke-isolated.mjs --html build/SoupirTheBastion.html --expect-version 0.2.054 --timeout 25000` for Chromium DOM/script smoke. That browser uses `about:blank`, mocked local/session storage and large-media substitutions; it cannot certify native HTTP F5, Android, complete 8-slot persistence, or actual audio playback.

## Next narrative stages, not shipped in v054

- v0.2.055: discoverability and repeated meaningful contacts (occupation/quarters/recognition by NPCs); quantify biographies actually heard during ordinary play rather than hiding rich stories behind sparse presence.
- v0.2.056: individual resident voice and context-sensitive replies; remove mechanically concatenated openings and generic "the person" labels through localized, age-aware editing and narrative QA.
- v0.2.057: event aftermath and personal chapters: make relatives, friends and antagonists remember player interventions proportionately, with durable EventLedger continuity, and without duplicating social mechanics.
- Subsequent passes: four-language editorial review, full gameplay path diversity, mobile UX and native persistence testing on supported environments.
