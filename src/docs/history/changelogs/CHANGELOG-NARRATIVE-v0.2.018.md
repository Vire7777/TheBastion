# SOUPIR: The Bastion - narrative development update

## Context

This update extends the existing YouthLives and NarrativeAftermath systems.
It does not replace EventLedger, alter the demographic model, create new
residents, resolve the canon's ambiguities, or add any sexual content to minors.

## Player-visible changes

- When a young resident still carries an unresolved social memory, ordinary
  conversation may contain a brief, non-identifying hint. Hints neither
  grant journal facts nor reveal another resident's name.
- After hearing a direct account from one participant in a persistent youth
  incident, the player may ask the other participant for their perspective.
  This action appears only when the player has actually heard the earlier
  account; gossip does not unlock it.
- Witnesses disagree or recall their experience independently without the
  game endorsing one voice as absolute truth. The original account remains
  in the common EventLedger; the second account appends evidence metadata
  only after the dialogue text has been rendered.
- A different colleague or relative may provide an account of a mentor
  taken by the Burners, but only if that resident already lived or worked
  alongside the missing person. A newcomer cannot claim those memories,
  and a successor's identity remains undisclosed.
- The second speaker names someone they knew in the spoken line, but the
  name becomes player knowledge only after the line reaches the display.
  Prior to the line, an unknown person's name is withheld from action labels.

## Integrity / testing

- Four languages: French, English, Spanish, Hungarian.
- New module: javascript/50-npc/61-two-perspectives-018.js.
- New deterministic regression suite: tests/suites/two-perspectives-018.test.mjs.
- New QA route: tests/narrative-player-path-018.mjs, which distinguishes
  unscripted route exploration from a separately marked guided test scene.
- The existing speaker state and EventLedger are reused. Only a small
  additive section, twoPerspectives018.answered, is persisted.
- No media, manuscripts or save-format version changes.

## QA commands

node src/build/validate-javascript.mjs
TEST_FILTER='v018 perspectives' node src/tests/run-tests.mjs
node src/tests/narrative-player-path-018.mjs --days 60 --seed example --policy curious

Run the ordinary browser smoke against the compiled commercial HTML.
HTTP-origin F5/Web Storage testing remains environment-dependent and must
not be reported as complete unless a native-origin test has actually passed.
