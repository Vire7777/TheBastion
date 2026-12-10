# Ongoing Stories — v0.2.056 engineering contract

1. **One source of truth:** `ContextEvents.threads['living:<storyId>']`; never create an alternate active-story table. Original family is metadata (`story.family`) and does not determine current membership after opening.
2. **Exclusive pool membership:** absence of a thread => original opening family; active thread => `ongoing_stories` exclusively; closed/interrupted => no event pool. A preselected but not actually opened instance does not count as started.
3. **Ordinary 5% gate:** `ContextEvents.TRIGGER_CHANCE` is untouched. Only event-weight selection after a successful trigger changes. No special forced triggers or invented actor movements.
4. **One dedicated registry definition:** `living_ongoing_stories`, weight 10. Its two recentness penalties are exempt; all ordinary events/families retain theirs. Family probability depends on all other eligible definitions and their weights; it is not a guaranteed flat percentage.
5. **Equal opportunity among eligible continuations:** `L.select()` samples uniformly from `L.pool(L.ONGOING_FAMILY, context)`. Not-due, wrong-location, absent-actor or blocked scenes are excluded before the draw.
6. **No ordinary timeout or six-thread ceiling:** an opened thread remains active across arbitrary days. Terminal authored choice => closed. Dead/unavailable-for-good cast member => interrupted. Transient absence delays without actor replacement.
7. **Legacy restoration:** v055 `expired/missed_encounter` threads are reactivated exactly once on reconciliation; cast, stage, flags, history, RNG and readyMinute are unchanged. Other terminal outcomes are never reactivated.
8. **Related NPC conversations:** `LivingConnections246.openNext()` preserves player-initiated continuations through existing real NPC dialogue, assigning the same ongoing family ID but no duplicate encounter. Unrelated NPC social stories are not silently converted to public events.
9. **Save safety:** old source saves migrate through game code, but native HTTP save-F5, installed Android, eight fully filled physical slots and cross-version downgrade remain unverified.
10. **QA:** compare real scene appearances, not merely generated world records; track opens, next scenes, terminal outcomes, eligibility and recurring threads in identical-seed cohorts. No claim of player-population statistical representativeness.
