# SOUPIR: The Bastion — v0.2.020

## Practical trails to a second account

After the player has **actually read a participant's firsthand account** of a resolved youth incident, that participant may be asked where the other person used to be encountered. The response names the real historical venue of the event, never a live position, and explicitly says that the person might not be there now. This is an optional, ordinary conversation action, not a generic story menu or teleportation.

- A rumour, private EventLedger truth, or a response prepared but never displayed cannot unlock the lead.
- The lead is saved only when the precise spoken line enters the conversation DOM. It survives normal game-state serialization and expires for UI relevance; no secret facts are taught.
- An encounter with the second participant gains a subtle situational opener, without revealing their testimony or deciding which person is correct. The existing second-perspective question remains optional and keeps both accounts independently recorded.
- If the second participant disappears, the question cannot promise an encounter.
- Existing :begin accounts remain usable when the story later resolves; the outcome cannot be learned prematurely.

## Resident voices

Youth testimony now receives a short personality-derived introductory phrase. Four broad delivery types are selected from existing traits (cautious, sharp, caring, measured). Each participant retains the same voice without drawing gameplay RNG. The same variation applies to a second participant's response and to how a first witness frames a location lead. No new character, crime, culprit, memory or event is invented.

All new lines are available in FR/EN/ES/HU. The changes apply to youth social incidents; the rest of the game's prose is intentionally unchanged.

## Preservation

No audio, artworks, novels, population, Burner quotas, mentor rules, romance restrictions, careers, save format or EventLedger schema has been changed. Source version changes from 0.2.019 to 0.2.020. The new module is `src/javascript/50-npc/63-witness-trails-020.js`; dialogue-commit integration is in `src/javascript/40-world/11-world-conversation-ui.js`.

## QA limits

The new contextual witness lead is a *possibility*, not a guaranteed second encounter. It depends on where people actually are and what the player chooses. A deterministic DOM-based path is not equivalent to manual Chromium play. Native HTTP F5 persistence and Android require a browser that permits those environments.
