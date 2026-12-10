# SOUPIR: The Bastion — v0.2.032

## Verified audit corrections, without forced narrative discovery

Based on v0.2.031 and the external v0.2.031 audit, this is a small corrective release. There is no new narrative engine, no off-screen NPC population, no guaranteed story quota, no automatic knowledge disclosure, and no changes to the player's work timetable.

- **Immigrant couples can be selected by normal weekly arrivals.** The old deficit-only recipe chooser often allowed only one adult in a given week, making two-adult families effectively unreachable. An existing couple recipe can now be selected occasionally where there is an adult need and room below the hard adult-cohort cap. It is a seeded contingent choice, not an immigrant-couple quota or automatic scripted family.
- **Guardianship age is plausible.** A newly generated guardian is at least ten years older than the oldest minor in their household. Biological parents continue to require at least an eighteen-year gap.
- **Historical grades survive disappearance.** When a taken inhabitant is compacted, numeric profession fields ending in `Grade` remain available in the archived identity; active schedules and simulation state are still discarded.
- **French UI language fixes.** Corrected missing accents in youth-related witness and discovery prompts, one truncated past participle, and a gender-neutral wording of a social quarrel report. The latter no longer refers to two female inhabitants in the masculine plural.
- **Spanish family wording.** Corrected ambiguous generic kinship phrases such as "my father or mother" and "my brother or sister"; existing sex-specific first-hand lines remain authoritative.
- **Restored two missing historical changelog documents.** The v0.2.025 and v0.2.031 files reproduce the original delivery reports without inventing undocumented features.
- **New automated tests.** Eight focused tests cover age plausibility, reachable couple selection, demographic bounds, archive grades, restored translation quality, and unaffected starting population.

## Explicitly left unchanged

- Burners' diplomatic tension and list quota balance. Their long-run behavior needs a separate gameplay decision.
- Economic survival and the cost of spending work hours in conversations. The player can schedule conversations later if the inhabitants are available.
- Youth episode generation and the frequency at which residents disclose personal histories. Lack of curiosity is not a bug; some residents can already approach through the existing NPC initiative/economic distress system.
- Android and native HTTP F5 are not certified by isolated-browser checks. External audit evidence from an independent environment is available, but it does not substitute for platform QA in this release.

No compatibility with older development saves is promised.
