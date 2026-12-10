# SOUPIR: The Bastion — v0.2.073

Base: v0.2.072. All previous source files retained. Scope: living underworld, real household economics, adult workforce, and player-led gang governance.

## Systems

- The Bastion now maintains a minimum population of **three living adult female escort workers** by recruiting from available adult existing residents, never fabricating NPCs and never changing the village population size. The transition retains the resident's identity, family and household, and is recorded internally. Vacancies caused by death are refilled by an eligible adult where one exists; first-time world generation and loaded campaigns are both handled. Essential occupation minimums are preserved.
- The former one-click gang cameo in the clandestine bar is removed. A real crew member is assigned a night visit in the NPC location scheduler; menu rendering does not teleport one. Absences for serious injuries and expeditions are respected.
- Persistent crew profiles now include loyalty, ambition, discretion and resentment. A specific rival and deputy are drawn from actual crew; social rivalry between them is recorded in the NPC relationship network. Crew membership changes correctly replace a departed rival.
- Every third day the network may conduct its own real collection, theft, protection, contribution or dispute. Actual NPC wallets, the gang treasury, household supplies, real kinship relations and limited, nonomniscient EventLedger records underpin consequences. The simulated world is not dependent on the player witnessing every incident.
- The network pays a real Council intermediary to protect its members from the **next** Burner List. The bargain expires after seven days and can fail if the gang has insufficient money. Published lists are never retroactively altered. A player who has become boss can explicitly fund the protection; it is not an infinite inherited privilege.
- Important gang promotions now require support from other members, not just mission counts and tribute totals. The boss can choose a deputy, help needy households, collect protection money, pay the Council and attempt internal reconciliation. These actions spend or transfer real resources and are limited to once per in-game day.
- Players can ask people they know about the consequences of street crimes, ask crew members about their loyalties, and question adult assassination targets about motives. Evidence may remain incomplete. A voluntary departure from the gang is irreversible.
- Previous recruitment traps, the boss's secret attachment, the vendetta, underworld crimes and all historical family consequences are preserved. No sexual coercion is a playable interaction.

## Engineering and tests

- New engine: `javascript/81-lower-district/49-underworld-society-073.js`.
- Four new dialogue files, English/French/Spanish/Hungarian: `49-underworld-copy-*-073.js`.
- New selected QA suite: `tests/suites/underworld-society-073.test.mjs`.
- Existing tests updated to honor real nightly NPC movement, the funded Burner protection, and game version.
- `tests/browser-smoke-isolated.mjs` has a focused `--focus society` path, on the real compiled SugarCube game.
- `version.json` and `build/javascript-manifest.json` updated. No source file deleted. No old media or official benchmark file changed.

### Known limits

The game continues to use a finite population, so a physically impossible state with fewer than three living eligible adult women cannot satisfy the minimum without inventing NPCs; the normal 180-person world and tested replenishments do satisfy it. The crew's ambition and opposition are a foundation rather than an exhaustive procedural civil-war simulator. Native-origin F5, Android/WebView and full end-to-end source compilation using Tweego are not certified in this environment. The public game was rebuilt by inserting the independently validated v0.2.073 JavaScript bundle into the byte-verified v0.2.072 SugarCube HTML, with unmodified CSS, passages and media.
