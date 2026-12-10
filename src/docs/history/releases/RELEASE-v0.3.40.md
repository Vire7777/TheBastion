# SOUPIR: The Bastion — v0.3.40 CANDIDATE

Parent: complete v0.3.39 CANDIDATE source. The parent remains unchanged.

## Change — ordinary mushroom cigarette retail

- **Central market / food-and-drink counter:** `smokedMushroomRoll` now appears as one physical item per purchase, with a base price of **7 tokens** and daily stock **2–5**. Daily market prices can vary with the pre-existing economy.
- **Lower District bar:** a separate cigarette offer appears alongside, but not inside, the drink menu. The player may either **smoke on site** (15 minutes, no inventory slot needed) or **buy one cigarette to take away** (15 minutes, one inventory slot needed). Both have a base local price of **8 tokens**, subject to the bar's pre-existing local pricing.
- **Illicit suppliers:** only `stimulantPowderSachet` remains on the list of additional clandestine parcels. Dealers no longer list or sell `smokedMushroomRoll`, including when an old saved supplier-stock record happens to contain it. The mycelium-water drug circuit is unchanged.
- **One object and one effect:** the retail and on-site choices use the pre-existing `smokedMushroomRoll` item and its smoking effects. No additional catalogue item, drug type, dependency meter or duplicated dose.
- **Gifts:** adult smoker characters respond modestly positively to a single cigarette; non-smokers can reject it. A cigarette does not qualify on its own as a generous prestigious gift and cannot be given to a minor. Habits are inferred deterministically from established NPC identity or explicit smoke profile; no active NPC economic production is simulated.
- **Four languages:** concise bar choice labels and narrative action feedback in EN/FR/ES/HU. Existing indirect object descriptions retained.

## Compatibility and invariants

- No new inventory identifier or save migration. Existing cigarettes in saves remain fully functional.
- Existing alcohol/water systems, ten-pour bottles, five bar **drinks**, three grades of mycelium water, gift rumours, relics, skill tools, housing and markets remain unchanged apart from the new retail cigarette listing.
- No player tokens debited when the bar purchase is blocked by insufficient funds or a full inventory. Smoking on site remains possible with a full bag.
- v0.3.39 source remains unchanged. Physical Android and genuine historical player save still require separate hands-on acceptance tests.
