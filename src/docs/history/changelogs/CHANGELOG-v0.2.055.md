# SOUPIR: The Bastion — v0.2.055

**Base:** full v0.2.054 archive. **Scope:** sharply shorter, severity-sensitive EventLedger retention and verifiable case resolution; no new story engine, characters, dialogue, illustrations or audio.

## Design change

- **Minor, closed, unknown-to-player anecdotes**: 7 in-game days (jokes, unthreaded routine memory mirrors, concluded maintenance notices and expired ordinary rumour publications).
- **Ordinary, closed interactions**: 18 days (routine help, welcome, ambitions, illness episodes after recovery and the actual problem's resolution).
- **Significant, closed relationship episodes**: 28 days (serious accusations, exclusions, romantic ruptures, reprisals, meaningful biographical responses).
- **Serious incidents with active consequences**: retained for however long the producer's real incident remains open; **time alone is never proof of resolution**.
- **Burner disappearances, essential survivor repercussions, player-known facts, active task/diary obligations, investigations and unrecognized source types**: protected from this compactor. Only allowlisted technical accounts are deleted.

These periods refer to *eligible EventLedger records*, not an automatic reset of feelings, persistent relations, family, jobs, health, reputation, debts or player memory. Normal ring eviction still archives protected facts. Exactly-once receipt IDs are never removed by compaction.

## Verified resolution guards

- YouthLives209: the owning episode must be `resolved` or `closed`, or a legacy episode must have an explicit `:outcome` tombstone. Open/interrupted youth stories and Burners' absence and aftermath never expire by age.
- PrivateLives041: `closed` / `lost` episode, or an explicit terminal ending receipt if the episode was compacted. Open episodes cannot be deleted.
- MaterialSocial037/038: a recorded scarcity incident can produce a third decision until **48 days after the originating problem**; all dependent records remain available while that window is open. Pending player mediation is also protected.
- BiographicalCrossroads039: a first meeting remains while its possible follow-up is pending.
- Water034 and Food036: symptoms remain while the physical incident is not repaired/withdrawn, an affected resident is ill, or a documented biographical sequel is still possible. Root cause records, investigations and player-known facts are not purged.
- Rumours: underlying `expiresDay` and `historic` status override the short timeline; historical and player-decision publications are protected.

The old separate v050 45/65/80/90/110-day opinion table, the broad 120-day social purge and the 90/95/120-day resolved-life heuristics have been replaced by one central policy. The compactor checks the recent ring and archive every three game days when events are emitted.

## Validation and limits

- New regression checks cover the three periods, contradictory cases (old but still open), terminal evidence, symptoms and repairs, material follow-ups, rumours, permanent facts, exact-once IDs and save/reload migration.
- Existing v050/v051 assertions were updated where they previously treated fabricated, unclosed events as safely disposable. The original behavior of source game producers was not changed.
- **No claim of native HTTP F5, Android/WebView, physical audio, filled eight-slot storage, or long-session performance certification** is implied by passing these source tests or isolated-browser smoke.
- Saves going from v0.2.054 to v0.2.055 retain their data; once records are legitimately pruned by the new rule, reverting to v0.2.054 cannot reconstruct the forgotten events. Back up saves before upgrading.
