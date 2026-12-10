# SOUPIR: The Bastion — v0.2.070

**Base:** v0.2.069. **Scope:** financial exploitation, adult criminal contracts, household consequences and real moral choices within the established Underworld career.

## Gameplay

The existing Lower District night-bar boss now offers four additional mission families, subject to rank requirements: collecting a resident's tribute, a protection demand against a trader, collecting the organisation's cut from an adult sex worker, and a violent contract against an adult target. These use existing persistent NPC records, wallet balances, the criminal career, the NPC conversation provider, and the single EventLedger.

Collection decisions: cover the demand with the player's own money, exert pressure to take only what the target actually possesses, delay payment, or report nonpayment. Covering the demand is charged once upon reporting back to the boss. Forged money, automatically completed missions, and duplicate payouts are disallowed. A contract can be refused by warning and sparing its adult target; attempted violence can fail and affects relations, network attention, and reputation.

The existing burglary and pickpocket outcomes now propagate hardship through real household links. Large losses can deplete adult cohabitants' food supplies. A murdered target is actually marked dead using the game's central NPC death rules. Relatives have contextual conversation openings regarding shortages or disappearances. People do not automatically learn the identity of a burglar or pickpocket; real identity knowledge must not be fabricated for relatives.

## Boundaries and compatibility

* No sexual service, coerced sex, sexual debt settlement, or sexual violence is an interactive option; only financial extortion involving adult sex-worker NPCs is modeled.
* No child or teenager can be a target of new protection, extortion, sex-worker collection, or contract missions. Minors in existing households may still experience nonsexual hardship as dependants.
* Career rank structure, all previous missions, the persistent boss and bar, the main game save format, and the global achievements remain intact.
* English, French, Spanish, and Hungarian localization is included.
* The frozen STANDARD V1 benchmark, books, audio, media, and base HTML engine remain byte-identical wherever applicable.

## Validation

* JavaScript manifest: 424 modules, no validation errors.
* Dedicated underworld household tests: 18/18 PASS.
* Selected regression: 138/138 PASS, including career, social action, economics, lower district, achievements, and family logic.
* Headless Chromium (isolated mocked storage): focused full interaction with actual SugarCube night bar, boss recruitment, mission selection, and moral covering/reporting PASSED with exit code 0.
* Broader browser smoke printed `BROWSER SMOKE PASSED`, including library, districts, saves with simulated storage, NPCs, mobile and layout. The external shell call did not capture the process exit status; native HTTP F5 and Android persistence remain uncertified.
* Rebuilt deterministic public JavaScript bundle into official v0.2.069 SugarCube 2.30 HTML after SHA verification. Full Tweego recompilation unavailable in this environment.
