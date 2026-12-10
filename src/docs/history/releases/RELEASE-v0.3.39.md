# SOUPIR: The Bastion — v0.3.39 CANDIDATE

Parent: complete source v0.3.38 CANDIDATE (unchanged). This is a fully separate source tree.

## Changes

1. Complete alcohol system: separate tolerance, dependence, craving/withdrawal, progressive intoxication, delayed hangover, time-limited social skill changes, advanced intoxication penalties and recovery. Single-use and 10-pour bottles reuse existing consumption path.
2. Two canon-compatible illicit consumables: prepared mushroom cigarette and stimulant powder. Separate effects, temporary skills, comedowns, dependence. Suppliers must actually be known; limited stock persists. Mushroom cigarette is a compatible game addition, not explicitly established to be mushroom-based in Tome I.
3. Exceptional/repeated gifts now lead to small **local** generosity rumours, only if the gift is genuinely appreciated; delayed by a day, restricted to real social friends/rivals and same neighbourhood, modest district reputation capped. No simulated NPC economy or use of professional tools by NPCs.
4. Item supply and price audit of all 83 active item definitions, safe resale. Re-obtainable workshop protective gloves and market sturdy satchel. Alcohol bottle prices/three mycelium qualities unchanged.
5. Full four-language item hint audit and nine additional literary rewrites across FR/EN/ES/HU. No numeric skill disclosures in the descriptions.
6. Existing v0.3.38 migration, liquor, 10 serving individual bottle and inventory/character skill mechanisms preserved.

## Validation

- JavaScript manifest: 570 modules; 0 syntax errors, missing files/dependencies or unapproved collisions.
- Localizations: 13,206 keys x4 = 52,824 strings, placeholders/render valid.
- Node: **2,889/2,889** tests, 16/16 shards, final logs zero failed; plus targeted v039 source and UI trade tests.
- Chromium: **8/8** isolated suites, including actual inventory consumption of both new substances, market/bar liquor, gear/hints.
- Tweego 2.1.1 commercial audio preflight 68/68 licences, 103 staged assets; two clean builds identical SHA256.
- QA caveats: the historical market-assortment test initially detected a malformed entry for the reintroduced satchel; corrected and the entire affected 180-test shard rerun successfully. Historical item-hints Chromium test also updated from 81 to 83 items and rerun successfully. Unmodified prior version is preserved.
- No validation on a physical Android device or a real historical player save. Status remains **CANDIDATE**.
