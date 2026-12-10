# Narrative player-path QA

The route test uses real game world-time hooks, real resident population,
ordinary conversation dispatch and the common conversation DOM renderer.
The observer's route is fixed before the world is generated. It can query
conversation actions shown to the player, but not hidden plot records.

Two observer policies are supported:
- `routine`: ordinary discussions only.
- `curious`: ordinary discussions; if a resident visibly hints at an incident,
  the observer may choose the existing YouthLives conversation action.

This is a simulated gameplay observer running on the actual runtime under a
minimal DOM fixture, NOT physical Chromium mouse clicks and NOT a full player
survival playthrough. The final `guided` section deliberately selects a
real existing resolved episode to verify both accounts in the same renderer.
It is separate from the blind route statistics and may not be counted as
unscripted discovery. If no such episode exists, it reports unavailability.

Reproduce:

node src/tests/narrative-player-path-018.mjs --days 60 --seed v018-player-route-A --policy curious --output /tmp/qa-A.json
node src/tests/narrative-player-path-018.mjs --days 60 --seed v018-player-route-B --policy curious --output /tmp/qa-B.json

A true native browser F5/Android release check remains separate.
