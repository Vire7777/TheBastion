# SOUPIR: The Bastion - v0.2.011: Vulnerable mentors, real succession

## Decisions implemented

The weekly Burner List does not immunize ordinary residents on the basis of
being doctors, pharmacists, chemists, clergy, secretaries, gate staff or skill
trainers. The only occupational protection is for elected Council members,
actual highest-tier Council jobs and the last level of a career: active
supervisors or terminal career-grade holders. The 32 starting trainers are
ordinary residents for this purpose, unless their *other* job grants terminal
rank protection. Existing demographic constraints and publicly announced
names are unchanged.

When a specialist trainer is taken:

1. Their permanent resident record is archived using the existing Burner
   disappearance path. They are not assumed to have been witnessed dying.
   Existing family loss, grief, economic and social consequences still apply.
2. Their skill receives an explicit vacancy. It is not quietly assigned to
   another resident by a lookup or after loading a save. Their old discovery
   record is not inherited by a new person.
3. A *newly immigrating adult*, not a resident already living in the Bastion,
   receives the appropriate professional occupation and the vacated skill.
   Multi-trainer losses need distinct incoming adults.
4. The immigration scheduler prioritizes adult arrivals while vacancies are
   open, subject to the existing population ceiling. Replacement occurs when
   a real incoming group arrives; it is not a teleportation or an immediate
   replacement at the moment of abduction.
5. The player's prior acquaintance with a missing mentor is remembered. If
   the player has learned about the departure (e.g. by reading the List),
   they can ask relevant coworkers and district residents for the successor.
   A conversation and sufficient trust reveal a name; the new trainer can
   then be approached in the normal mentoring system. An unknown former
   mentor cannot produce an omniscient quest or map marker.

Successive losses of the same specialty keep only the latest departure as
searchable, preventing an old known teacher from disclosing an unrelated
later teacher to the player.

## Implementation details

- `javascript/50-npc/58-burner-population-200.js`: rank-based exemptions,
  mentor loss hook, adult-immigration bias and replacement occupations.
- `javascript/50-npc/15-skill-mentor-registry.js`: persisted vacancies,
  migration, successor inquiry dialogue actions, initial deterministic
  assignment (does not consume global RNG counters).
- `javascript/50-npc/10-npc-population-system.js`: a departed infirmary
  receptionist is not silently resurrected by role reinitialization.
- `javascript/50-npc/16-mentor-turnover-i18n.js`: EN, FR, ES and HU dialogue.
- `build/javascript-manifest.json`: add new translations after dependencies.
- `tests/suites/mentor-turnover-211.test.mjs`: focused regressions, including
  repeated loss, recruitment, private knowledge and save/restore.
- `tests/mentor-turnover-long-audit-211.mjs`: 180-day world simulation.
- `tests/suites/burner-population-200.test.mjs`: update the old blanket
  immunity assertion to the new policy.

## Unchanged

The diplomatic demand system (low 3, ordinary average 6, high 9), population
minimum/maximum bands, persistent families, and established List publication
remain unchanged. All six original novels, covers and original audio assets
are byte-identical to the previous source. Audio commercial-rights issues
remain unresolved; this is a development build, not cleared for sale.

## Validation record

See the accompanying external QA archive for the complete sharded unit and
integration results, deterministic long simulations, build output and
Chromium smoke run. Full browser reload/native persistence and Android
WebView/APK tests are not claimed.
