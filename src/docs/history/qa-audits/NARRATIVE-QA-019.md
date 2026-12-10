# v0.2.019 — Narrative discovery player-path observations

Use reproducible 60-day observations using the real world-time hooks and conversation
DOM render path in a Node fixture. The public route and NPC selection are fixed
*before* the world is generated. The simulated observer can follow only actions
actually shown in the dialogue. Incidents are read from internal state solely
for the **audit metrics**, never to decide who the simulated player approaches.

```
node src/tests/narrative-player-path-019.mjs --days 60 --seed v018-player-route-A --policy curious --output qa-player-A.json
node src/tests/narrative-player-path-019.mjs --days 60 --seed v018-player-route-B --policy curious --output qa-player-B.json
```

- `groundedCues`: actual hints heard in the opening and verified through the DOM.
- `groundedFollowups`: clicked/answered contextual questions (some responses
  are *deliberately* non-nominative observer-only leads).
- `firsthandFromFollowups`: player actually learned a firsthand youth episode
  during the follow-up; a generic coworker lead does not count.
- `observedYouth`: active **last-event** episodes known at end, which may be lower
  than total accounts heard, as the story can evolve and its lastEventId change.
- `spontaneousSecondPerspectives`: a second-person action that was actually
  offered by the modal and selected by the curious route policy.
- `blind`: snapshot of key metrics **before** running any guided fixture.
- `guided`: a directed post-route two-account test, NEVER counted as spontaneous.

These are **runtime DOM-emulated** trajectories, not multi-day manual Chromium
playthroughs. Run browser smoke separately, and explicitly flag the unavailable
native HTTP F5/localStorage and Android checks where applicable.
