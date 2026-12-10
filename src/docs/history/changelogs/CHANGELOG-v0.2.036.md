# SOUPIR: The Bastion v0.2.036 - Food safety and local material hardship

Base: complete v0.2.035 sources; version increment +0.0.1.

## Shared social simulation

- Added an occasional unsafe food batch incident for **real residents of all ages**, not a separate children's or adults' story engine. The cause is fixed in EventLedger before any witness speaks: poor ration storage or dirty preparation. Real stomach illness and recovery use the existing NPC health clock; no player knowledge is granted by the event's creation.
- One affected resident can describe their symptoms if the player actually speaks to them. Only then can a player examine local storage or the preparation area. Preservation, Observation, Medicine and Reasoning affect the diagnosis; examining the wrong site does not invent evidence of a different cause.
- Persuasion and Streetwise can convince staff to quarantine suspect food without knowing its exact cause. After a proven diagnosis, Preservation and Crafting can help discard the unsafe batch. Attempts may fail. Outcomes commit only after the exact dialogue is displayed to the correct participant, in the same district and on the same day.
- Existing cooks, vendors, storekeepers or servers may withdraw an unsafe batch without the player. Quarantine stops further exposure without curing already-ill people. Later recovery is a separate event, which a resident can describe without crediting an unobserved intervention to the player.
- All new lines and actions are provided in French, English, Spanish and Hungarian.

## Economic connections

- A faulty water installation or unsafe food lot can now cause **real, bounded losses** to personal food/water reserves and occasional replacement expenditure for adult households living in the affected district. This is integrated into the already existing NPC pseudo-economy, respecting its normal daily caps and household schedules.
- The existing `EconomicPressure.priceMultiplier` now includes a small **location-specific** surcharge when the queried sector and location match an active local problem. Quarantined water costs more while safe service is unavailable; repaired water supply removes the surcharge. Elsewhere prices are unaffected.
- These changes do **not** confiscate rations or flasks from the player's inventory. They also do not yet represent an entire district-wide water utility, municipal warehouse or guaranteed market-wide price shock. A crisis can be invisible to a player who never encounters it.

## Architecture and regression requirements

- One new `SocialFabric021` stream (`neighborhoodFood036`) and one material-food module. No new WorldState root, independent scheduler, quest engine, fact ledger, actor or artificial witness. `EventLedger` remains the authoritative source of truth.
- The existing food-suspicion dialogue between adults, adult and youth social producers, Burners' Lists and other activities remain intact.
- New test suite `material-consequences-036.test.mjs` checks 13 deterministic scenarios, including cross-age illness, wrong hypotheses, render-only disclosure, autonomous intervention, actual economic loss, local price effects and recovery.

## Known limits

- Food lots and neighborhood water are a **limited shared social/economic model**, not an integrated district water-storage and distribution simulator. Player thirst, private inventory and the generalized supply catalogue are deliberately unchanged.
- No fixed number of cases, requests, discoveries or successes is promised in an ordinary playthrough. The player remains responsible for working and choosing when to talk with residents.
- HTTP-origin browser refresh with persistent storage, native Android/WebView and long human playthroughs need independent certification.
