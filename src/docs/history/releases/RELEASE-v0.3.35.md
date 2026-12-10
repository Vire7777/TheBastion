# SOUPIR: The Bastion — v0.3.35 candidate

Source: complete candidate v0.3.34. Six redundant non-relic active tools were removed and old inventories migrated to equivalent retained tools. **Old-world relics are excluded from the skill-tool quota and remain unchanged.**

- 26 regular equippable active tools across 32 character skills. Every skill is supported by exactly 1 or 2 regular active tools. Maximum of 32 ordinary skill tools respected.
- 26 career paths still have a valid, relevant assigned tool; several careers share one natural instrument. The burglary pry bar is retained.
- Each equipped tool grants exactly +2 temporary total skill points; removing or switching erases the bonus. No permanent stats or XP.
- Retired tool IDs: `writingKit`, `insectCage`, `doseVial`, `worryStone`, `cordCoil`, `merchantLedger`. Old inventories, equipped tools, pending rewards are mapped to `notebook`, `insectTongs`, `medicineVials`, `escortBadge`, `ropeCoil`, `magnifyingLens` respectively, idempotently.
- The ten Old World relics including `peddlerCompass` retain their original properties, bonuses, rarity and gift behavior. They are not counted as skill-tool choices or toward the per-skill limit.
- 80 active catalog items total. All active items have indirect descriptive hints in French, English, Spanish, and Hungarian; the altered tool hints match their new bonuses without numeric language. Career-sensitive gifts are preserved for all 26 ordinary active tools.
- Construction materials, housing/casino/pit recipes, artistic salvage, consumables and bag capacity (+4/+8) unchanged.

Build, regressions and QA results: see `RELEASE_QA_v0.3.35.md`. Candidate until physical Android/real saved-game validation.
