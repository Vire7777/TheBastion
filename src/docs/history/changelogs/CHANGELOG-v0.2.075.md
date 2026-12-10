# SOUPIR: The Bastion — v0.2.075

**Base:** v0.2.074. **Focus:** Upper District gaming-club management and the godfather's occasional genuine visit.

## New gameplay

- The established mafia boss sometimes leaves his existing Upper District residence to attend **the same real club**, on a rare scheduled evening, rather than being spawned by a UI render. Outside these visits his old home rules remain.
- A player who genuinely reaches the mafia's **right-hand rank** may run the club. The player can invest the network's **actual treasury** in more card, bone-dice, or new roulette tables; open/close purchased tables; enlarge the private lounge; increase fraud oversight; recruit/dismiss up to four genuine adult NPC guards; and choose cautious/balanced/aggressive management.
- A closed cards or bones table really stops that existing game from being played, even from a stale browser action. The pre-existing games retain their established rules while open.
- The funded roulette is **playable**, with enumerated house odds and a hard liquidity check so no jackpot is paid with nonexistent funds. Its actual wagers and payouts flow between the player and the existing mafia treasury.
- Each day, **actual named NPC visitors** wager their real saved tokens; the same visitors travel to the casino during opening hours. Paid guards attend real shifts; signing bonuses and wages are transferred to their saved wallets. One daily ledger settles real wagers, payouts and salaries without inventing or duplicating cash. The history is bounded to 14 nights.
- More tables and an aggressive policy can increase profits and attract the Bastion guard's scrutiny. Heat raises tension with the Council, modifies the real Upper District/Council records and certain Councilor–godfather NPC relations, and can lead to real fines and short roulette suspension. If pressure grows, the actual godfather's relationship to the player right hand deteriorates. Oversight and a conservative approach reduce pressure but have economic opportunity costs.
- Private management figures are visible **only to a qualified mafia right hand**. Ordinary guests can play funded public games but cannot inspect the criminal treasury.
- New interface labels and event texts are provided in French, English, Spanish and Hungarian.

## Engineering and preserved canon

- Five new JavaScript modules: `javascript/82-upper-district/56-gaming-management-075.js` and four translation packs in `javascript/81-lower-district/51-underworld-copy-*-075.js`.
- One added test suite `tests/suites/underworld-gaming-management-075.test.mjs` and incremental additions to `tests/run-tests.mjs` and Chromium `tests/browser-smoke-isolated.mjs`.
- Existing Upper District interface/actions now respect the newly managed physical closures. Existing v074 scenarios updated to account for a rare, real godfather visit and autonomous club revenue.
- **No changes** to the Burner List's fixed STANDARD V1 benchmark, original media, novels, save schema, or population baseline. No new club or fake NPCs.

## Actual QA and limits

- **449 JavaScript modules** validated against the authoritative manifest.
- **29/29 v075 tests** passed; **125/125 final distinct selected Node tests** passed across new casino tests and v071–v074 regressions (29 + 27 + 21 + 48).
- Real headless Chromium with the final public HTML: `--focus management` returned exit code **0** with successful live checks of club, investment, roulette, guard controls, rare godfather presence and public debug disabled. Earlier focused v074/v073 tests also returned exit code 0 before the final old-game closure gate; the final v075 focused run verifies the rebuilt bundle.
- The general Chromium smoke was **incomplete** and was killed by its 95-second runner deadline; it reached district translations without a final verdict. This is not counted as a pass or as a demonstrated game failure.
- The exhaustive registered Node suite (**2,112 tests**), a real-origin F5 persistence test, and Android/WebView were not certified. The HTML was made by byte-verifying the official v074 SugarCube 2.30 engine, passages and original script, then substituting the newly validated **public** v075 JavaScript bundle; full Tweego recompilation was not possible in this environment.
