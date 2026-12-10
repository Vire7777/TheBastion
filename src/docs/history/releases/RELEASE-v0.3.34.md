# SOUPIR: The Bastion v0.3.34 — Skill coverage and active tools

Candidate generated exclusively from full v0.3.33 candidate source. Original v0.3.33 archive and its rules are unchanged.

- Audit of all 32 canonical character skills. Before this release, active tools did not cover scavenging, learning, instinct, deception, willpower or composure.
- Five new useful, giftable active tools: scavengerProbe (+2 scavenging), learningSlate (+2 learning), listeningCone (+2 instinct), forgedPasses (+2 deception), worryStone (+1 willpower, +1 composure).
- The **existing**, unique old-world relic peddlerCompass is now equippable in the active-tool slot (+2 navigation), without changing its value or rarity, and without duplicating the item. Its prior passive +1 Navigation while carried was removed, so it never stacks with active +2.
- Each of 33 tools has exactly +2 temporary total effective points across at most two character skills; none grants permanent XP, and equipping a new tool replaces the old.
- All 86 active objects have narrative item descriptions in French, English, Spanish and Hungarian. Five restored descriptions, eleven previously vague tools and five new double-skill descriptions were reviewed or improved for practical relevance without displaying statistical promises.
- Twenty-six career mappings and all non-tool equipment bonuses, eight artistic salvage parts, ten functional old-world relics, construction material recipes, gifts, casino and insect-pit progression remain intact.
- Five new tools are obtainable from the central market and have explicit occupation-affinity gifts; the restored relic compass keeps high-valued relic gift behavior.

Complete skill-by-item coverage and French item hints: `docs/current/RAPPORT_COUVERTURE_COMPETENCES_v0.3.34.md`.
Machine readable additions: `docs/current/ACTIVE-TOOLS-SKILL-COVERAGE-v0.3.34.json`.
New automated regression: `tests/regressions/skill-tools-coverage-v0334.mjs`.
No physical Android or community save certification. Candidate until certified.
