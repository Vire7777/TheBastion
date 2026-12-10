# SOUPIR: The Bastion — NarrativeCasting (release 0.1.226)

## Scope and source

Built on the complete 0.1.225 `src/`. The entire original source tree, story
texts, French manuscripts, three English novels, covers, art and audio remain
present. No compiled `build/` is included in the source-only ZIP. The canonical
version number is recorded in `src/version.json`, with unchanged save format v3.

## A common, shared casting service

`setup.NarrativeCasting` is placed in `javascript/50-npc`, not inside Council.
`find({role,subjectId,locationId,incidentId,day,excludeIds,motives})` reads
existing adult population, social ties, dated biographical facts and debts and
returns scored, ranked candidate descriptions. The optional motive filter
rejects candidates for whom that motive is not plausible; it does not invent
motives. Search does not mutate the world, reveal names or consume persistent
RNG streams. `select(query)` makes an event-seeded weighted choice, recording
one eligible motive and any supporting event ID in a compact return object.
The caller must persist this result at creation time: later changes in social
relations must not rewrite yesterday's hidden cause.

Available motivations: duty, uncertainty, loyalty, fear, debt, revenge and
opportunity. A private revenge requires a real grievance/resentment; debt
requires an extant obligation. A public declaration is not proof of guilt.

## First playable integration

- `Scapegoat.ensureWitness()` now obtains an eligible adult witness via the
  shared service rather than its former Council-specific ranking. It saves a
  private motive, and older saves with existing witnesses keep their original
  witnesses. The known statement and its credibility remain distinct from
  actual guilt.
- A real adult **accuser** is selected when a new scapegoat case is created.
  The accuser and their private motive are fixed in the case save; the board
  displays the person's public denunciation but never prints the secret motive
  before it is discovered.
- The board allows an interrogation (30 minutes) with two kinds of outcome:
  an account that reveals a personal motive, or a refusal. Revealing a
  remembered fact that the player already knows is reliable; a rare confession
  is otherwise possible. Exposing a personal interest can weaken the social
  pressure without proving innocence or guilt.
- A denunciation against the original suspect is never transferred to a
  redirected suspect. No minor can be an accuser, witness or target.
- Added complete FR/EN/ES/HU versions of new texts. Kept existing UI forms,
  events, cooldowns and the save schema unchanged.

## Observable regression gates

- 19/19 new casting unit tests passed: purity, eligibility, motive plausibility,
  incident-seeded variation, effect of day-one grievances at day 30, confidentiality,
  identity at save/reload, board buttons and four translations.
- 133/133 selected combined narrative/Council/rumour regression tests passed.
- Chromium/SugarCube: new board, actual accuser/question button, 30-minute cost,
  private motive protection, v3-compatible JSON state snapshot and day-30
  retained casting passed.
- Existing Chromium v224 witness → statement → verdict → day-30 consequence
  regression passed after the integration.
- Complete deterministic JavaScript build and Tweego compilation passed.
- The full historic set of 914 tests and Android APK were not completed.

## Narrative reading — honest limits

The report script `tests/narrative-journal-226.mjs` writes a developer-only
human-readable audit, which includes privately stored motives and must never
be exposed in the player UI. The verified 30-day full-population sample
(130 real adults and minors) generated 37 social acts: **22 loans and 15
repayments**, and 2 public cases. An automated listener actually discovered
3 of the 37 deeds. In this sample neither Council case reused a preceding
autonomous social act. All 37 were technically learnable through the speakers
while fresh, which does not mean any normal player would meet them. The full
serialized state grew about 24.1% in this whole-world scenario — this is
**not** directly comparable to the v225 isolated autonomy memory benchmark.

Longer full-world journal runs exceeded the execution budget, the 90-day
narrative simulation is **not** certified. Existing unit regressions validate
30/90-day individual memory behavior; do not mistake them for a complete
90-day systemic playthrough.

The next gameplay work should increase social-act diversity and lead the
Council toward previously meaningful conflicts **without** manufacturing
past events or leaking private reasons. In particular, this audit's dominance
of loans/repayments makes the lack of quarrels/solidarity conspicuous.
