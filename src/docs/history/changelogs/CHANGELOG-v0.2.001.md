# SOUPIR: The Bastion - v0.2.001

Base: complete official v0.2.000 source. Runtime game version in `src/version.json` is `0.2.001`.

## Behavioral change

The Burner List is no longer secretly preselected 7-14 days before its announcement. That procedure belonged to the abandoned idea of introducing temporary people before they were taken. All candidates are now real residents of the active Bastion population, and new families join through the existing immigration subsystem regardless of the Lists.

- The weekly tribute demand remains variable and diplomacy-sensitive. The Expedition Yard generates it at its existing public announcement (3-7 days before collection), not two weeks before.
- Real names are drawn from residents actually alive and eligible when that weekly List is first posted. The posted names stay persistent through saves and until collection, apart from explicit appeals and real demand revisions.
- No `secretNomination` records are generated, no ahead-of-time list planning, and no reservations of names for future weeks.
- The player learns a posted name only when they read the public List. The ordinary opportunity to petition after publication is unchanged.
- Collection continues to remove real residents permanently, with demographic floors, protected occupations and mentors, family grief, economy effects and immigration unchanged.
- Old v0.2.000 saves: ahead-of-time plans that had never been read or delivered are discarded on migration; already-read or completed lists are kept for narrative consistency. The existing save-format version is unchanged.

## Scope

Two existing JavaScript modules and the dedicated test suite were updated; `src/version.json` is incremented by exactly one patch version. All pre-existing files from v0.2.000 are retained. No new NPC generation scheme and no modifications to the Burner canon.

See `QA-v0.2.001.md` for validated checks and limitations.
