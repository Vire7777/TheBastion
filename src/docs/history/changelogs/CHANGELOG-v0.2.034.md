# SOUPIR: The Bastion v0.2.034 - Neighborhood water and resident health

Base: v0.2.033. This is a cross-age, skill-based, independently evolving social incident, not a separate youth or adult engine.

## Gameplay

- An inhabited district may experience a deteriorated water filter. The fault and the affected residents are recorded in the existing EventLedger. The player does not automatically learn the cause or even that a fault occurred.
- Real residents of different ages can develop an existing, persistent stomach illness. A repaired filter stops additional exposure; it does not instantly cure patients.
- An affected resident can describe their symptoms in a real, rendered conversation. Mere preparation of a line, a rejected rendering, or speech attributed to the wrong NPC does not disclose it to the player.
- Having learned a firsthand account, the player may investigate the appropriate neighborhood using Observation, Medicine, and Reasoning. Mechanical and Crafting abilities inform a separate repair attempt. Investigation can fail without fabricating a diagnosis; failed repairs leave the physical fault in place.
- A real mechanic or repairer from the simulated population can repair the fault without any player intervention. Player and NPC interventions both leave an EventLedger record.
- Dialogues and action labels translated into French, English, Spanish, and Hungarian.

## Architecture

- Reuses SocialFabric021, EventLedger, existing conversation rendering validation, existing NPC illness progression and character skills, without a new WorldState root, narrative engine, hook, invented resident, or quest marker.
- Water-incident data is a stream inside SocialFabric021, whose existing daily producer calls the incident updater.
- Existing adult and youth specialized narrative rules are left intact. The event is accessible to both populations.
- Economic water stock, market prices, player water reserves, and Burners' tension are unchanged. The filter failure affects the modeled NPC health system only.

## QA

- 11 new functional tests in tests/suites/neighborhood-water-034.test.mjs.
- Full suite: 1534/1534 passing across 69 shards. An initially shortened Hungarian symptom sentence failed the historic localization fidelity check; it was corrected and the entire affected shard (22 tests) re-executed successfully.
- Static architecture validation: 378 JavaScript modules and 98 runtime resources. Commercial Tweego/SugarCube build passed, with 66 licensed OGG sources.
- Targeted 60-day water-lifecycle simulation: two faults (days 15 and 49), ten illness episodes affecting eight unique residents, both autonomously repaired by an existing mechanic, no automatic player knowledge. This is not a 60-day full-world campaign.
- Isolated Chromium smoke assertions reached BROWSER SMOKE PASSED on v0.2.034. Genuine HTTP-origin F5 persistence and Android/WebView are not certified for this build.

Known limitations: no direct effect on the central water inventory or player hydration; the social-health incident currently uses a single filter-fault cause. Broader material causes and independent resolution paths are future development work.
