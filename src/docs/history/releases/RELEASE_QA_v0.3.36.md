# SOUPIR: The Bastion — QA v0.3.36 candidate

**Source:** complete v0.3.35 candidate, retained unchanged. This version revises six object concepts and their indirect descriptions without changing skill-point amounts, the relic compass or unrelated gameplay.

## Catalogue / compatibility

- **79 active objects**, including **25 ordinary active tools** and the **one rare compass relic** that can be equipped, but is excluded from the ordinary-tool cap.
- The 25 ordinary tools represent 31 of the 32 skills 1-2 times each. **Navigation is represented by the existing compass relic**, and is deliberately not counted toward the ordinary-object quota.
- All **26 career routes** retain a logical equipable activity object; insect-keeping is linked to observation, expedition trapping to snares, mycology to a Patient Root manuscript, pharmacology to a herbalist book, and steel-baton guard work to Combat.
- No two compasses or stacked Navigation bonuses. The compass remains one of the existing **10 relics**, with identical definition and rarity to v0.3.35.
- **Four retired item IDs** migrate into new or existing objects, plus two historic legacy aliases redirect to available choices; inventory, worn slot and queued rewards migrate once without extra money.
- Item labels and descriptions are in French, English, Spanish and Hungarian; the lore term Crocheuse is preserved consistently in all four languages.
- Construction materials (14), artistic salvage (8), consumables (10), six other equipment slots (12 objects), housing, casino, pit and +4/+8 bags remain unchanged.

## Tests performed on final source

- **Node regression suite:** 2885/2885 passed, **0 failed**, 16/16 shards in 20 log parts.
- Focused Node tests: lore-professional-tools-v0336, ordinary-tool-balance-v0335, skill-tools-coverage-v0334, active-career-tools-v0332, professional-tool-gifts-v0333, item-ecology-v0330 and item-hints-and-underworld-v0328: PASS.
- **Chromium smoke:** tools332, skilltools334, inventory326, itemhints328, hintplace329: **5/5 PASS**, including 390px mobile viewport.
- **Tweego 2.1.1 + SugarCube:** two identical compiled HTMLs, SHA-256 `5e40c2a55807140e036ba4951f668508345b935633278239e6f9bc357598dc39`.
- **JavaScript:** 567 ordered modules, 103/103 assets, 0 manifest/syntax errors; 68/68 recorded audio licence sources cleared in commercial preflight.
- **i18n:** 52,716 text values, 13,179 keys in four languages, placeholders and rendering pass.
- ZIP integrity and SHA-256 of every release archive validated separately.

## Limits

No physical Android device or individual player/community save was supplied. Migration tests use representative constructed old-save states. Status remains **candidate**.
