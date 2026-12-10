# SOUPIR: The Bastion — v0.2.074

Base: **v0.2.073**. Scope: clandestine-bar intelligence, genuine gang attendance, mafia patron's Upper District home and introduction, earned Upper District access, and right-hand management of the existing gaming house.

## Features

- **Bar as an actual intelligence hub:** the real bartender and adult sex workers can disclose an actual member's name through a private conversation and a skill check. The player does not learn the boss's location, gain an introduction or unlock the gang merely by asking. Failed approaches leak no membership. An ex-smuggler retains the established advantage of recognizing actual mafia members.
- **Gang presence:** two real adult network members attend the clandestine bar on rotating night visits using NPC-location scheduling, with absence handling for serious injury and illness. The actual mafia boss does **not** sit at the bar. The existing deputy works at the Upper District gaming house in evening hours.
- **Boss's Upper residence:** the existing persistent racket boss occupies a private home in the Upper District, with rare daytime absences. No second boss is spawned and the boss's former residence is retained in state history.
- **Audience and passes:** only a genuine successful introduction from the bar offers escorted Upper District entry and a temporary audience. A player cannot bypass it just by learning the boss's name. Personal acceptance into the gang subsequently grants a durable Upper District pass, including for members loaded from earlier saves; exile revokes it. The boss's residence appears as a real action on the existing Upper District screen.
- **Gaming house owned by the network:** on reaching the right-hand rank, the player can supervise daily incidents in the already-existing Upper District club. Cases include possible cheating, ruinous gambling, a complaint by a wealthy visitor and a missing accounting record. Choices may require investigation, mediation, compensation, debt collection, refusal or threats. Outcomes change real NPC wallets/relationships, the real gang treasury, upper-district standing and recorded social events. No invented gambling establishment, fabricated NPC or free money.
- **Localization:** all new public actions and their outcomes are available in English, French, Spanish and Hungarian. Unchanged old books, audio, imagery, scenes and fixed benchmark.

## Engineering

- Five new runtime modules: `javascript/82-upper-district/55-underworld-venues-074.js` and four `javascript/81-lower-district/50-underworld-copy-*-074.js` packs.
- New suite: `tests/suites/underworld-venues-074.test.mjs` (19 tests); registered in `tests/run-tests.mjs`.
- Updated: `javascript/81-lower-district/41-underworld-career-069.js`, `build/javascript-manifest.json`, `tests/browser-smoke-isolated.mjs`, `version.json`. No old file removed.
- Browser smoke gained `--focus venues`, testing the real rendered Upper District home and gaming house under the public SugarCube HTML.

## Verification and boundaries

- 444 JavaScript modules statically validated; all 19 new tests and 88 recent selected regressions passed.
- Real headless Chromium focused tests `--focus society` and `--focus venues` passed with exit code 0.
- Full browser smoke printed `BROWSER SMOKE PASSED`, including old library, navigation, translated districts, casino, and mocked eight-slot saves; its launcher exit code was not recovered cleanly.
- Full 2,083-test Node registry not executed in this release. Native F5 with real origin-based storage and Android/WebView were not validated. SugarCube 2.30 HTML reused the original version's byte-verified engine and passages; public JavaScript was rebuilt and substituted, because Tweego was unavailable.
- The official pinned STANDARD V1 benchmark and 143 pre-existing playable assets are untouched. This is not a new territory-war simulator, a second gang, or an autonomous coup system.
