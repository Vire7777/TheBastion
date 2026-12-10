# Adult relationship echoes — implementation contract

The authorial rule is: **being important to someone is not the same thing as being loved.** Friendship, love, rivalry, resentment, routine, shared history and emotional ambivalence may coexist. A long-standing opponent's disappearance can hurt, bring relief, do both, or make surprisingly little difference. The game must not declare any one of these responses universal.

## Actual fact sources

The following are allowed to influence an emotional reaction:
- directional `NPC.socialLinks` scores and roles from both participants;
- real shared episodes produced by `PrivateLives041`, *not* fictional retrospective meetings;
- the surviving resident's recorded disposition;
- an actual Burner selection or a completed adult private-life ending with outcome `distant`.

The captured snapshot stores small numeric values plus stable seed-keyed choices. It cannot be rewritten after the missing resident's archived links are removed. Capturing the link occurs in `BurnerPopulation200.applyLoss`, **before** `compactDeparted`.

## Temporal and narrative rules

- Burner selection: survivor's reactions can be heard after days 1, 6 and 16. The removed person's active story ends; they are **not** declared dead, returned or found. A friend and a rival use the same possible emotional modes with different weights.
- A real adult private-life ending with outcome `distant`: the two living adults may separately reflect on the change after days 3 and 12. Neither is represented as abducted, deceased or unable to speak. These are reflections rather than forcibly created reconciliations or breakups.
- Captive-related testimony requires an actually linked adult with a meaningful relational footprint. At most four adults per removal receive new reflection threads. Unrelated bystanders cannot gain private firsthand accounts automatically.
- One private testimony at a time, once per speaker per two days; all events persist in the existing EventLedger, and only a rendered reply causes player knowledge and name disclosure. No quest is unlocked by simply seeing an action's label.
- Adults missing temporarily on an expedition postpone a testimony, they do not lose the relationship or suddenly become dead.
- Only residents aged 18 or above on **both sides** can participate in these adult threads. Existing youth and family mechanisms are unchanged.
- Long-term performance: short local scheduling queues (85 days, 140 threads) and EventLedger pruning of unobserved old echoes; known facts remain preserved.

## Current coverage limits

Some historic social-autonomy acts and special career conflicts do not yet emit an adult relationship echo. This integration reuses real Burner selections and `PrivateLives041` adult distant endings, avoiding an untested second relationship simulation. New voices are editorially authored in FR/EN/ES/HU but have not been reviewed by four native speakers. Native Android and a full 365-day cross-version timing comparison remain separate validation items.
