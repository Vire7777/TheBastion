# SOUPIR: The Bastion — QA v0.3.37 candidate

Source: full v0.3.36 candidate (untouched), followed only by the alcohol-distribution v0.3.37 changes.

## Verified features

- Central market: mushroom beer (`mushroomBeerFlask`) and cut spirit (`cutSpiritFlask`) are sold with food and water; neither whisky (`strongSpiritFlask`) nor White Death rakia (`whiteDeathRakiaFlask`) appears in central-market offers.
- Lower-district clandestine bar: five drinks are served: mushroom beer, cut spirit, house mix, cricket whisky and White Death rakia.
- Four of those drinks (all except the house mix) can be purchased as physical bottles in the bar. The browser smoke performs a real click on a rakia bottle, checks inventory/tokens, visits the Central Market and clicks a beer purchase in the food market.
- Low-strength mushroom beer reduces thirst but still increases intoxication; stronger spirits increase thirst. Inventory consumption works using existing effects and game-time rules.
- Existing cut- and strong-spirit item IDs and save compatibility are preserved. The old strong spirit is relabelled cricket whisky.
- Four complete translated names and indirect descriptions for new/relabelled drinks, plus localized bar menu/action/result strings in French, English, Spanish and Hungarian.
- Only two new physical items; 81 active object definitions, 12 consumables, all existing gear, tools, relics, construction materials, artistic salvage and save mappings unchanged.

## Final QA

- Complete Node suite: **2885 passed / 2885 selected, 0 failed**, across 16 shards and 20 log files.
- Focused test: `tests/regressions/alcohol-venues-v0337.mjs` PASS; existing item-ecology, lore, active-tools, skill-coverage, tool gifts, item hints and market-assortment tests PASS.
- Chromium 6/6: `inventory326`, `tools332`, `itemhints328`, `hintplace329`, `skilltools334`, `alcohol337`.
- 567 JavaScript modules validated by manifest tool, 103/103 runtime assets, no syntax/dependency/i18n duplication errors.
- 52,760 i18n values across four languages PASS, correct placeholders and player-facing output.
- Tweego 2.1.1 build reproduced byte-identically twice: SHA256 `c89e2c0e71cc2c4162fa40b95c57d7273bdaa18616fbd3c27a4062cc11571f03`.
- Recorded audio licences: 68/68 cleared in commercial preflight.
- Two former regression expectations were revised to match the actual expanded catalogue and food-stall assortment; their invariant checks remain strict (including bar-exclusive strong spirits).

## Outside this release

Alcohol addiction/tolerance/withdrawal, hangover, time-phased skill buffs and NPC alcohol dependence are **not** implemented by this limited market/bar update. Physical Android device testing and a live, older player save remain unverified, so the version stays a candidate.
