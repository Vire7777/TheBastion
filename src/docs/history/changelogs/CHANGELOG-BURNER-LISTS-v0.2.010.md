# SOUPIR: The Bastion — v0.2.010

## Diplomatic Lists: six residents per ordinary week

This version revises the **human demands**, not the fact of abduction or the names already drawn. The existing `burners.tension` scale (0–100) drives the number of people the Bruleurs ask the Bastion to surrender each week:

| Tension at the List's announcement | Children | Teenagers | Adults | Total |
| --- | ---: | ---: | ---: | ---: |
| 0–20 (low) | 1 | 1 | 1 | 3 |
| 35–60 (ordinary) | 3 | 2 | 1 | **6 on average** |
| 80–100 (high) | 4 | 3 | 2 | 9 |

For tensions 21–34 and 61–79, a stable, reproducible probability interpolates between adjacent profiles. For any given due day, worsening relations never generate a lighter demand. The random decision uses existing deterministic seeds, so reloads do not reroll the same List.

The ordinary profile varies across **5, 6, and 7** people, with balanced variations in either the children's cohort or the teenagers' cohort. The eight-week seeded schedule contains one -1 and one +1 variation in each of those cohorts: over complete eight-week cycles it is exactly 3 children, 2 teenagers, and 1 adult per week on average. No cycle asks fewer than three or more than nine people.

Late changes to published tribute plans **can still modify material supplies** (food, water, medicine, fuel, tools, materials), but no longer add extra people secretly, which otherwise made the *final* normal-tension average exceed six. A new human quota is chosen for each new List at its announcement, using the tension then in effect. Human names are assigned only by the existing publication/nominations system; the revised quota does not preselect NPCs.

A List is a **demand**, not a guaranteed headcount: the existing minimum demographic bands, key-job protections, real named residents, family persistence, shortfalls, consequences, and migration systems all remain operative. The migration-demand bias now targets 3 children, 2 teens, and 1 adult rather than the earlier 3/2/2.

## Files changed

- `version.json`: increment to 0.2.010.
- `javascript/85-expedition-yard/20-expedition-yard-state.js`: diplomacy-driven quotas, balanced ordinary variations, cohort totals, late revision rules.
- `javascript/50-npc/58-burner-population-200.js`: matching immigration demand bias.
- `tests/run-tests.mjs`: register focused regression suite.
- `tests/suites/burner-quotas-210.test.mjs`: eight unit/integration checks.
- `tests/burner-quotas-long-audit-210.mjs`: real daily WorldTimeHooks long-run validator.

All original audio and books are **unchanged**. The Cendriers were already present in v0.2.009, including the infirmary event and `cendrierBites` NPC injury, and this version does not reintroduce them redundantly.

## Sound choices still pending

The two prior commercial-use warnings remain in place: `field-market.ogg` (CC BY-NC) and `field-lower-bar.ogg` (possible copyrighted jukebox music). See `docs/history/notes-techniques/AUDIO-OPTIONS-v0.2.010.md` for sourced alternatives. The actual original sounds have **not been replaced**, pending comparison by ear.
