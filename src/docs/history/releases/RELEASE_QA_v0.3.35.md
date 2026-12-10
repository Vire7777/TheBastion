# SOUPIR: The Bastion — QA v0.3.35 (candidate)

**Source:** v0.3.34 CANDIDATE complete source, unchanged original. **Change:** consolidation of ordinary active tools only, keeping relics outside the per-skill quota.

## Catalogue and compatibility

- **26 non-relic active tools**, with precisely **32 skills covered** and 1 or 2 ordinary tools per skill.
- **27 equippable objects in the tool slot** including one old-world relic compass. **Relics are excluded from both quotas** and retained exactly as in v0.3.34.
- 80 active items total: 10 Old World relics, 14 construction materials, 8 artistic parts, 10 consumables, 12 worn pieces and 26 ordinary active tools.
- All 26 benchmark careers have a usable tool; six redundant ordinary tools retired with physical inventory, equipped-slot and queued-reward migration.
- +2 temporary effective skill points per equipped tool, zero permanent XP. All active objects are giftable; professional likes and dislikes are preserved. All four localization dictionaries carry hints and labels.
- Housing, casino and insect pit construction recipes, artistic recipes, and bags +4/+8 unchanged.

## Tests executed in this candidate

- **Tweego 2.1.1 / SugarCube**: deterministic HTML compilation (two identical builds). Commercial audio-register preflight: 68/68 recorded rights.
- **JavaScript integrity**: 567 modules, 103/103 runtime assets, 0 syntax errors or manifest problems.
- **Localization**: 52,720 values in 4 languages, 13,180 keys.
- **Focused Node regressions:** ordinary-tool-balance-v0335, skill-tools-coverage-v0334, active-career-tools-v0332, professional-tool-gifts-v0333, item-ecology-v0330, art-salvage-bags-v0331, item-hints-and-underworld-v0328 and inventory-tooltip-viewport-v0329: pass.
- **Chromium isolated**: tools332, skilltools334, inventory326, itemhints328, hintplace329: 5/5 pass.
- **Full Node suite:** 2885/2885 passed, 0 failed; 16/16 shards (20 log parts). Independently rerun on the final v0.3.35 sources.

Final deterministic HTML SHA-256: `98787969e2fcb227830737f41b89d5a5da4de34e13bd7ccd9aad39e61436e809`.

## Remaining limits

No physical Android test and no player's real previous save were supplied. The conversions were exercised using representative constructed old save states. Successful automated tests are not proof that every long playthrough is bug-free. The game is a **candidate**, not a final release.
