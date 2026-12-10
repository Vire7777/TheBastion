# SOUPIR: The Bastion — v0.2.071

**Based on v0.2.070.** This release deepens the single existing Lower District underworld career without introducing a second gang, generic off-screen characters or a new parallel quest system. The mafia boss is the *same persistent NPC* responsible for the housing racket in v0.2.064–070.

## Entering the organisation

* You must meet a **real, surviving adult member** of the organisation who is actually included among the clandestine bar's patrons. Successful social interaction provides a referral to the boss for a later visit. Merely hearing the boss's name elsewhere no longer bypasses the referral gate.
* A player whose former occupation was **smuggler** receives an easier introductory social check and recognises network members in the Persons screen, marked by a small dagger symbol. Outsiders cannot read the gang's private membership from a hidden roster.
* Actual criminal contacts, the location's opening hours, the existing careers registry and the persistent world clock remain authoritative.

## The boss's moral code and hidden loyalty

* The boss keeps his actual adult crew and one beloved adult sex worker out of **future Burner selection draws**, before lists are formally published. Existing nominations and already announced lists are never rewritten; the protection does not extend to arbitrary smugglers, children, or unrelated residents.
* A genuine **secret directed affinity** is added to the two existing NPC relationship records, once per campaign. The player's knowledge of the relationship is separate from its reality and can only be gained through a successful rumor at the bar.
* The special levy placed on that woman is strictly greater than her real, current cash reserve. The boss rewards the recruit who covers the debt personally or reports the nonpayment honestly, rather than punishing the woman.
* To accommodate world-generation seeds without a local adult female sex-worker NPC, one suitable existing adult woman can take up that occupational role deterministically; no extra population is created. Her identity, occupation and social history remain persistent.

## Adult collection and difficult choices

* Some targets who possess money still deny being able to pay; some genuinely have nothing. Persuasion/observation can reveal the difference without disclosing an omniscient exact wallet balance to the player.
* Added targeted ways to **request payment calmly**, **seize a real food/water ration**, **impose a short nonsexual chore** or **attempt a physical beating**. Each interacts with the original NPC wallet or household supply systems, records specific persistent outcomes and carries trust/fear/resentment costs. A beating can fail. An empty wallet does not yield invented tokens.
* Existing options to cover a victim's debt, grant more time, apply pressure or report nonpayment remain available, along with contracts targeting adults only.
* Sexual exploitation is a subject in the narrative context; coerced sexual favors, sexual services as debt settlement, sexual assault and any sexual content involving minors are not playable mechanics.

## Irreversible retaliation and redemption

* Beating the boss's beloved adult worker triggers **permanent expulsion**, loss of the underworld job, a ban on the clandestine bar, reduced criminal-network trust and a saved personal vendetta.
* The player's home can receive repeated extortion visits and damage. Responses include paying from the player's actual balance, fleeing, fighting or submitting. Failed escape/resistance can cause serious injury and **the existing permanent `blindInOneEye` / `oldInjury` traits**, with their real skill, fight and survival effects. The same daily visit cannot be collected twice.
* After time has passed, the injured woman may accept a **genuine apology plus real restitution**, based on a difficult social check; no acceptance is automatic. Reconciliation ends pursuit but not the permanent expulsion and bar ban.
* Alternatively, the exiled player can find and kill the **real boss NPC** via an extremely difficult encounter. His actual death ends pursuit but likewise does not lift the gang or bar ban.

## Engineering, consistency and compatibility

* Five new manifest-managed JavaScript/localization modules; one dedicated test suite; five explicit, justified wrapper overrides in the JS module manifest.
* Four languages: English, French, Spanish and Hungarian. All named gang members and the beloved are actual persistent adults; no sexual criminal missions involving minors.
* No changes to the immutable `tests/benchmark-standard-v1/` files. All 143 previously delivered playable media entries retained byte-for-byte, including books/audio.
* `version.json` is v0.2.071. The full v0.2.070 SugarCube compiled HTML and previous JS were SHA-256-verified before replacing the JS by the newly validated deterministic public bundle. Full Tweego source recompilation, native F5 and Android remain outside the verified scope.

## Validation

* All **429 JavaScript modules** passed manifest, architecture, direct-state, i18n, asset and syntax checks.
* **26/26 dedicated new tests** and **127/127 selected earlier regression tests** passed (0 failures), in independent runs.
* **Focused isolated headless Chromium** test passed with exit code 0, checking the actual bar passage, real member introduction, real join button, special levy, assault, permanent expulsion and first paid reprisal; the sidebar and global achievements were also checked.
* Broader browser run reached `Runtime version: 0.2.071` after the library, saves, investigation, mobile and layout checks, but did **not** return `BROWSER SMOKE PASSED` before its external runner limit. It is incomplete, not a certified full pass.
* A complete 2,021-test run, native persistent-origin F5, real media playback and Android/WebView were not executed for this update.
