# SOUPIR: The Bastion - v0.2.050

**Base:** v0.2.049. **Release:** v0.2.050. The source archive is complete and rooted in `src/`.

## Ask an NPC about someone else

- Adds **"What do you think of...?"** among regular conversation topics. The existing conversation modal presents an inline type-ahead search, not a separate global roster screen.
- Suggestions begin at **three typed characters** and narrow on every keystroke. Search is accent-insensitive and matches the residents' full first and last names.
- Only names already known to the player are offered; the search does not reveal strangers through guessing. A selected person must exist in the actual NPC population, and the speaker cannot be their own subject.
- The NPC answers from **their own current directed relationship**: trust, affection, resentment, fear and familiarity. Two people can hold different or contradictory opinions. No role, secret or private truth is leaked merely by opening the search.
- Some replies add **one firsthand, still-relevant anecdote**, drawn from an actual witnessed social event. The system may also give only an overall impression. A recent loan followed by repayment can replace an earlier, forgotten quarrel; partial repayment is not described as complete repayment. Replies are authored in FR/EN/ES/HU and observed through the existing central conversation/ledger rendering boundary.

## Two short-lived memories per directed pair

- Adds a compact `opinions050` stream inside **SocialFabric021**, not a second narrative engine. Each directed pair remembers at most the **last two** registered firsthand social facts, with expiration by importance (9-40 in-game days); each pair can therefore forget a quarrel without losing its current relationship values.
- Receipt payloads store only day, event kind, speaker role, expiry and ledger serial; no rendered dialogue, redundant witness list or long-form transcript is copied.
- At most 360 directed pairs are retained, with regular expiry pruning. A relationship's overall sentiment remains in the existing NPC social link after all anecdotes expire.
- EventLedger may now remove **selected expired, unobserved and resolved social anecdotes** from its recent ring and archive. Known-to-player entries, tasks, active obligations and historical events outside this limited allowlist retain existing protections. Idempotence markers remain so deleted stories cannot accidentally trigger again.

## Quality, scope and limitations

- New targeted regression tests cover three-character filtering, names that remain hidden, the last-two receipts, independent directed opinions, post-expiration impression, exact loans vs partial repayment, save/reload, protected notebook facts, event compaction and four-language vocabulary.
- New genuine Chromium interaction test clicks the topic in the compiled game, types `sa` then `sar` then `sarah`, selects a named result, and reads the resulting anecdote. Do not report this browser test as a native-HTTP persistence validation: it injects the real compiled HTML into an isolated Chromium page with test storage.
- The new two-reminder rule governs this **NPC opinion feature**, not every other specialized historical ledger or quest system. We intentionally do not delete unfinished investigations, player-known stories or major irreversible events to chase an artificial save-size target.
- The selected event-family expiry policy is conservative; other data, including the processed-ID ledger and archived residents, can still grow. Long-run storage improvements must be measured independently; this release is not an unlimited-memory guarantee.
- No original book, artwork or audio was changed. No sexual content involving minors was added.
