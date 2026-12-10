# SOUPIR: The Bastion v0.2.060 — Resident stories, one continuation policy

**Base:** v0.2.059. **Version:** v0.2.060. This release does not alter the population, survival, Burner selection, original novels or asset licensing.

## A unified listener for young and adult residents

- Added `ResidentStories060`, one conversation-provider bridge for actual witness accounts from young people's incidents, private lives, material incidents, biographies, adult attachment/grief and the already authored Living Stories.
- Both ages now use `SocialFabric021.storyWeights()`: **20** for an eligible, genuinely player-followed story, **8** for an eligible new story. This is a *relative selection weight*, not a 20% encounter probability. The original 5% contextual-event draw is unchanged.
- The new `social060:follow` question is displayed only for a real, visible resident whose prior story the player learned through EventLedger or the existing authored-story history. It never discloses whether an unpublished continuation exists.
- Youth and adult follows share the same short 2-day question cooldown. The older seven-day generic youth-incident question retains its separate cadence for new, unknown incidents; it no longer suppresses follow-up of stories actually known to the player.
- If no sequel is currently available, each speaker can refuse or report no news. No characters are teleported, no plot event is generated to satisfy the player, and no knowledge is awarded on preview.
- Each family retains its existing real-world producer and its **post-render witness observer**, which remains the only authority for teaching events to the player. The single EventLedger remains the source of social facts.

## Chronology and durable continuity

- A young person can relate the real initial incident retrospectively, before discussing its actual outcome, disappearance, shock or reflection. An interrupted incident is not rewritten; all events keep their true world dates.
- A completed youth episode with an undiscovered sequel is retained after the old scheduling window if the player truly knows the story.
- Private-life conversations now prefer the earliest *player-unknown* chapter, rather than repeating the beginning through another witness while a later factual chapter is ready. Another witness's point of view remains possible when nothing new exists.
- Adult grief/estrangement threads previously outside the followed-story classifier are now supported by the same continuity policy and retained past the old 85-day scheduler cutoff if relevant chapters remain unheard.
- In a shared listening question, all available eligible young and adult chapters use the same selector. Author-staged Living Stories still use ContextEvents for choices and eligibility; their direct continuation is exposed through the same generic question only when already ready.

## Benchmark and reliability

- The 300-day benchmark agent can now choose `social060:follow` and existing `living246:continue` buttons. A direct authored continuation is actually played using the existing ContextEvents/LivingStories stage and choice APIs instead of being silently counted as an offered but unplayed event.
- A translation fallback in the NPC initiative module is no longer eagerly evaluated when a translated scene exists.
- Extended tests include hidden-chapter protection, chronological narration, actual youth/adult follow-up results, old thread retention, authored-story availability, translation keys and the unified weight.
- Legacy tests expecting an outcome before an unknown opening were updated to the new intended chronological behavior. A historically false 10-incident minimum in a fixed 120-day youth scenario was updated to the verified, already existing cadence; game generation was **not** increased to satisfy a test.

## Scope and limitations

This is a presentation/knowledge-continuation unification, not the merger of all *world-story writers*. Youth, adults and authored-choice stories retain distinct generators because their actual causes and consequences differ. The 20:8 weighting cannot override story eligibility, deceased/absent witnesses, unavailable locations or player reluctance. Full 300-day comparative campaigns and physical-device Android/F5 persistence are not certified in this patch.
