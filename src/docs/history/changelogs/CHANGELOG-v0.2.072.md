# SOUPIR: The Bastion — v0.2.072

**Base:** v0.2.071. **Scope:** discoverable, choice-driven entry into the existing underworld organisation. No new gang or boss was created.

## The clandestine bar now hosts real conversations

Five actual adult patrons, drawn from the existing world population, can be addressed with ordinary NPC conversations. Their membership is not automatically disclosed. A normal player must first learn a person's occupation in conversation before the contextual question *'Tu n'aurais pas du boulot pour moi ?'* can appear. Former smugglers retain their prior special ability to recognise gang members from their icon and may start the approach immediately. Nonmembers give an ordinary refusal. Knowing the boss's name elsewhere no longer bypasses referral.

## Three different initiation tests

The test varies deterministically with the real contact and the in-game day; it can be retried later or approached through a different contact.

1. **The introduction fee trap:** the mafioso asks for a large advance (up to 80% of available tokens). Payment removes real tokens from the player and adds them to the genuine NPC's wallet. The recruiter then denies being paid. Confrontation, persuasion, a real tactical fight or walking away produce different persistent outcomes. Calling the trick without paying may impress the contact; particularly suspicious recruiters demand a further proof of judgement.
2. **The fabricated debt:** a member asks the player to collect from the actual adult bar employee. The player can question the employee, demand proof, refuse to intimidate the innocent or attempt the collection; social consequences follow, without fabricated financial transfers.
3. **The informer accusation:** a recruiter wants an unsupported name of a customer supposedly reporting to guards. The player may keep counsel, withstand a composure/persuasion test or betray an actually known patron. Fictitious names cannot be invented to pass the scene.

All scenes use actual residents, the established NPC conversation provider, real skills, social relationships, the world clock and the existing tactical FightMinigame. They are not single-click automatic introductions. Successful nonviolent judgement earns an audience the following night; winning the fight allows a same-night audience. The boss's actual recruitment and subsequent career remain separate.

## Reliability and localization

* Save-safe state persists scene, contact, referral and outcomes, with once-only transfer of money and anti-repeat checks on the same night.
* No new sexual coercion interactions or underage criminal sexual missions.
* French, English, Spanish and Hungarian dialogue and action labels added; the four-language translations were checked for duplicate keys and missing module references.
* Frozen `tests/benchmark-standard-v1/` files, game save schema, audio, original novels and all other playable media are unchanged.
* New suite `tests/suites/underworld-recruitment-072.test.mjs`; browser smoke has focused multi-step recruitment UI assertions for v0.2.072.

## Validation

* 434 JavaScript modules statically validated and rebuilt into public bundle with developer tools disabled.
* 22/22 new recruitment tests; 125/125 selected regressions in combined final run.
* Chromium headless focused browser passes with exit 0, including real bar patron list, profession gating, contextual offer, rejection, unchanged wallet and delayed boss meeting.
* Broader smoke reached runtime, NPC systems, inventory and mobile/layout checks, but did not emit final `BROWSER SMOKE PASSED` or a clean exit before its external timeout: **not certified as a complete run**.
* Public HTML uses verified previous SugarCube HTML and byte-exact JavaScript substitution rather than full Tweego source recompilation. Native F5 persistence and Android are not certified.
