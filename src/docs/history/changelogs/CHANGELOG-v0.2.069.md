# SOUPIR: The Bastion — v0.2.069

## Playable underworld career, one existing criminal network

- Same persistent boss as the v0.2.064 housing-racket storyline; no cloned mafia chief or unrelated second gangster population.
- Two genuine access routes: ask an adult NPC with a criminal occupation who knows/trusts the player, or hear guarded rumours inside the existing Lower District night bar. Name knowledge alone is not membership: a later audience at the bar is needed.
- Six positions: Lookout, Runner, Operator, Lieutenant, Right Hand, Boss. No deadlines or automatic promotions. Explicit thresholds in cumulative successfully reported work, real payments and criminal assignments.
- Four assignments grounded in active game systems: a courier handoff to a named venue owner (real NPC conversation); a paid mycelium-water sale (only after transfer and payment); genuine pickpocketing (only when tokens actually stolen); a break-in at a named living adult resident's Lower District home (actual wallet changes and suspicion risk).
- Hand in actual tokens to the boss for each completed job, or be refused until the owed tokens are available. Abandonment and failed actions carry social and reputation consequences. A growing trusted career gives limited discounts at two existing criminal sale networks.
- At Right Hand rank, optional attempted coup by assassination or nonlethal mutiny. Uses real graded skill resolution, the actual boss NPC and existing death, relations, reputation and housing-racket systems. Success grants leadership; failure expels the player and damages relationships. The boss does not respawn as an anonymous replacement.
- The previous housing-racket collectors stop scheduling visits when the player becomes their network's boss.
- Formal career provider, open-ended journal goal, real conversation action provider, persistent EventLedger records, no new location or independent gameplay engine.
- French, English, Spanish and Hungarian UI and dialogue.
- 21 new focused regression tests, more cross-system regression tests, and a browser integration journey that really visits the bar and clicks to join the network.
- Small defensive correction: the existing global-achievements menu mount tolerates incomplete DOM mocks used by older translation regression tests; normal browsers unchanged.
- Target selection previews wallets without creating the full social-action profile of every NPC, protecting save size.

## No changes

- Save format schema, official STANDARD V1 benchmark fixtures, 143 gameplay media assets, global achievements gallery (23, including 5 secrets), library.

## Build/QA note

Tweego was unavailable, so the public JavaScript bundle was regenerated from the validated 422-module source manifest and substituted exactly once into the SHA-256-verified v0.2.068 compiled SugarCube 2.30 HTML. Full Twine passage recompilation was not performed. Chromium about:blank storage is simulated, not native F5 or Android/WebView verification.
