# SOUPIR: The Bastion - v0.2.042

Baseline: complete v0.2.041 source. Increment +0.0.1. The game retains its existing SugarCube, EventLedger, SocialFabric021, ConversationProviders, expedition, HumActivity and WorldTimeHooks systems; it does not create a second NPC population, cosmology or inventory.

## Physical Hum silence and conversations

Any physically recorded HumActivity silence, spontaneous or triggered by the existing public gathering, suppresses the continuous Hum sound **and all music**, including intermittent organ/music spots. Unrelated physical environmental sounds remain possible. The audio settings are not changed: the engine resumes the appropriate tracks on the next game-time audio synchronization after the interruption ends. The same SceneAudio predicate is used for both forms of silence.

When the player experiences the actual interruption in a world passage, the shared EventLedger records their firsthand physical awareness. A new optional discussion entry appears with real residents: "As-tu remarque que le Bourdon s'est arrete ?" (with accents in the real French localization). Responses vary by cult affiliation, fearfulness, risk tolerance, age, and subsequent recruitment to the new interpretation. The question remains available for a limited time after the event, but not before a real firsthand observation. The actual words are learned only after the player clicks and the conversation is rendered. Four language localizations: French, English, Spanish and Hungarian.

## Three evidence-based discovery arcs

- **Unfamiliar insect**: a successful actual hunting-party expedition can bring back a physical specimen attached to its real report; a real keeper examines it several days later. The specimen can be catalogued or lost. It is compared tentatively with documented Haven organisms, not declared a newly proven species. The player can learn the discovery through the actual rendered expedition report or a participant's conversation.
- **Outside map and forgotten site**: a successful real salvage expedition can return a physical plan indicating a possible exterior relay, depot or pumping annex. A second actually scheduled salvage expedition is needed to verify it. Its return produces one of three durable results: traces confirmed, ruins unusable or unverified. The location is **documented** by the expedition system, not misrepresented as a newly navigable district on the existing Bastion map or a free item in the player's inventory.
- **New interpretation of the silence**: a real recorded Hum interruption can inspire an existing adult believer to present an unproven warning, possible hope or test. Nearby actual residents may join or criticize; their relations and memories change over days. The movement can become a small discussion circle or fade. Original cult affiliations remain unchanged, and no explanation of the Bourdon is declared objectively true.

Shared infrastructure: SocialFabric021 for bounded persistent state and links; EventLedger for causal events and observational knowledge; ExpeditionYard for source evidence and actual subsequent expedition; ConversationProviders to render optional conversations; WorldTimeHooks for daily autonomous progression. The pre-existing public gathering code can connect real participant discussions with the new discoveries.

## Test gates and known limits

- 14 dedicated Node tests cover actual Hum interruption, audio mute/restoration while sliders remain unchanged, diverse responses, firsthand vs heard knowledge, specimen research, report-originated maps and real follow-up expeditions, emergent belief circles, legal age and translations.
- The complete Node regression is divided into 69 shards; see the accompanying QA evidence for precise counts. Real Chromium testing activates the optional Hum question by clicking the rendered conversation button, verifies silence affecting both Hum and music, and confirms that the reply is recorded only after display. Generic browser smoke is also run separately on the final HTML.
- The Chromium DOM smoke uses an isolated `about:blank` injection and mocked storage, due to restrictions on HTTP localhost/file navigation in the test environment. Native persistent F5 reloads and Android/WebView are **not** certified by this test. Real speaker output and audio autoplay policies depend on the player's device.
- Site discovery in this version is a genuine persistent and expedition-verified outside-world record, **not** a physically walkable new map area or a newly simulated dungeon. Creatures are **not** automatically invented or spawned outside successful expeditions.
- Save compatibility with older development versions is not guaranteed, in line with the project's development policy.
