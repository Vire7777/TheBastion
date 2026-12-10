# SOUPIR: The Bastion - v0.2.051

**Base:** v0.2.050. **Scope:** transition performance and bounded social-event storage. Complete `src/` archive; no game content, artwork, books or audio removed.

## Smaller working state during travel

- SugarCube 2.30 continues to make full copies of the game state on passage transitions. We have **not** replaced or monkey-patched its state-clone implementation: experiments with browser-native cloning were slower on old saved worlds.
- The EventLedger recent-record ring is now **384** rather than 640 entries. Entries that are still relevant to a player, witness, quest or other feature are archived under their original identities, not silently forgotten at eviction. The existing public history UI can request at most 300 entries.
- Long-lived event IDs used to prevent repeated consequences now have two representations: an exact, serialized **packed JSON array** for cold IDs and a small mutable dictionary for new IDs. A non-persisted WeakMap Set speeds duplicate lookups during the active passage. Legacy v3 saves with the old dictionary migrate additively, without changing the save format version or losing deduplication.
- The EventLedger periodically discards **only allowlisted, resolved, unobserved old routine anecdotes** (selected youth interaction captions, old resolved water/food symptom notices, non-thread NPC memory mirrors and stale rumour-exists markers). Known-to-player events, Burner List entries, surviving reactions, investigations, outstanding tasks, promises, loans and irreversible consequences are protected.
- On-demand NPC opinion reminders still expire independently. No character's current relationship, family, job, housing, inventory, reputation or social consequence is reconstructed from a deleted anecdote.

## Evidence, not a speed claim from file size alone

- Two independently executed versions, v050 and v051, replayed the same **300-day deterministic seed A** with real `WorldTimeHooks`. The entire serialized game state outside `eventLedger` remained **identical at every checked milestone**.
- State JSON at J300: **2,265,575 -> 2,065,795 bytes (-8.82%)**. The event ledger: **872,415 -> 672,635 bytes (-22.90%)**. `npcPopulation` did not change.
- In isolated Chromium at J300, 5 back-and-forth quarter changes: **96.7 -> 89.5 ms median (-7.4%)**. Five standalone `State.create` calls: **88.7 -> 81.7 ms median (-7.9%)**. These results can vary with CPU load; the movement path and underlying passage rendering are not completely optimized.
- The legacy v050 J300 state, **migrated in memory only**, showed a larger synthetic `State.create` improvement when the 384-entry ring was applied, but this is **not** the real-playback result and must not be confused with it.

## Checks and limitations

- An exact-ID and save/load regression suite protects packed markers, migration from old saves, intentional tombstone removal, known-to-player facts and Burner List history.
- Full Node suite, deterministic J1-J300 run, Chromium actual navigation and dialogue smoke, and archive-by-archive file comparisons accompany the release in QA.
- Native HTTP browser persistence is **unverified** in this environment: its Chromium browser returns a policy block for `http://127.0.0.1`. Android/WebView, multi-slot save performance on hardware and audio playback on speakers are not certified.
- This is a measured improvement, **not** a complete solution. `npcPopulation` still grows and clone cost still increases with game age. No riskier shortcut is silently substituted for the canonical SugarCube save format.
