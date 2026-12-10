# Resident stories — architecture contract (v0.2.060)

## Authoritative data

1. NPC world producers create real incidents in their original time and place: youth209, private041, social material/biographical, adult049, biography249. The record is written once to **EventLedger**.
2. `SocialFabric021.socialThreadKey` maps a record to a stable, typed story key. The shared known-thread set is derived from records **actually taught to the player**, never from hidden facts or actor selection.
3. `ResidentStories060` is the single conversation *selection* bridge for resident stories. Its policies are adapters for the original providers, not replacement authors or a second database.
4. `SocialFabric021.storyWeights()` gives the same 20:8 followed/new preference for *eligible* young and adult stories. A candidate is eligible only if its real provider has a valid witness, location and date.
5. A follow question is available only if the speaker is present/visible and the player has already learned something about that resident. Its presence reveals **no unpublished sequel**. The answer may honestly be empty.
6. `ConversationProviders.observeRendered` forwards an exact, genuinely rendered utterance to the original provider's observer, and only then can `EventLedger` record the player's knowledge. A preview or no-news answer cannot reveal a hidden chapter.
7. A known story with an unheard valid sequel is preserved across time-limited queue cleanup. Permanently removed protagonists cannot be made to appear; interrupted narratives keep their true cause.
8. `LivingStories` is intentionally a separate *authored choice-state* manager (ContextEvents.threads), while observed world facts and resident testimony still belong to EventLedger. Do not create a duplicate choice store or reveal secret casting from hidden stages.

## Expected negative behavior

- Unmet stage conditions, unpresent witness, wrong neighborhood, not-yet-due sequence and interruption can all yield no follow-up.
- Returning to the same person can give a different emotional perspective on already known events without necessarily generating a new world event.
- The 20 weighting does **not** imply 20% daily chance. The 5% contextual check and eligibility filters remain unchanged.

## Regression procedure

From the source root's parent:

```
node src/build/validate-javascript.mjs
node src/build/audit-event-routes.mjs
TEST_FILTER='v009 youth|v021|v022|v025|v026|v028|v029|v030|v031|v037|v039|v041|v046|v048|v049|v054|v055|v056|v057|v059|v060' node src/tests/run-tests.mjs
node src/build/build-javascript.mjs
node src/tests/browser-stories-060.mjs --html playable/index.html --expect-version 0.2.060
node src/tests/benchmark-survival-narrative-300d.mjs --days 12 --difficulty medium --profile established --social-style habitue --world v060-qa --out smoke.json
```

The browser-stories-060 smoke tests Chromium's actual SugarCube bootstrap and module contract; the exhaustive browser-smoke-isolated.mjs has a separate much larger scope. The 12-day benchmark is a functional smoke, **not** evidence of 300-day balance improvements.
