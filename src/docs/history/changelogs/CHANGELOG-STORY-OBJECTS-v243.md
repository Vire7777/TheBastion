# SOUPIR: The Bastion - v0.1.243 - Objects with a life of their own

Base: v0.1.242. Declared gameVersion: 0.1.243. Save format: v3, additive state section only.
This release contains the complete src directory and no prebuilt game.

## Scope

A narrative object is not a quest reward. It exists because something happened to
real people in the simulation. Work, exploration, speech and rumour merely offer
ways to encounter it, with no guarantee that the player will ever understand it.

## World, truth and object persistence

- Add StoryObjects, a small state-backed register for unique physical objects.
  One instance has exactly one authoritative holder (ground, player, merchant,
  NPC, destroyed) and retains an individual history, contents and disclosure flags.
- The player's existing inventory holds only a non-stackable `story:<id>` token.
  On generic removal from the bag the object is left physically in the current
  location. Central market and lower-district resale transfer custody explicitly;
  the central market can resell the very same object, without creating a copy.
- The pilot lost plush toy is created only after a real girl, her linked mother,
  and actual savings exist. The saved money is deducted from the mother's NPC
  wallet. Families are selected from existing generated relationships and
  economic conditions. Some seeds have no eligible family and no toy.
- The original loss, private family conflict, and a possible public complaint
  are recorded as separate facts. Gossip requires a real adult contact of the
  mother to have overheard it; hearing gossip does not expose hidden truth.
- Merely finding, holding or examining the toy does not reveal the savings.
  Opening its seam pays out the stored tokens exactly once. Returning the sealed
  toy restores the original amount to the household; returning an opened toy
  gives the toy back without pretending the money was recovered.
- The player may drop, burn, sell, buy back or return the toy. There is no
  forced mission, quest marker, correction or moral judgement. The family may
  suffer in the background without the player hearing about it.

## Ordinary discovery, not the five-percent event system

- Forge work checks for a lost toy at shift completion, using a separate
  deterministic keyed roll (pilot threshold 16%). Ordinary exploration of the
  forge sector has its own independent roll. No loss or no object at that
  location means no eligible discovery, whatever the roll.
- The forge discovery appends a quiet additional line to the *normal work
  settlement*, after wages and injury decorators. It does not create a
  ContextEvents or PublicEvents encounter and does not change the public 5%
  trigger or its RNG counter.
- If the inventory is full, the toy remains at the forge and becomes a visible
  ground pickup. An unobserved object is never advertised to the player.
- A family conversation can mention the missing item according to trust,
  urgency or direct prior knowledge, without granting private testimony until
  its text is actually displayed. A local rumour can give another path into
  the same story, without automatically revealing the contents of the toy.
- All new player-facing strings are provided in FR, EN, ES and HU.

## Files and integration

- New: `javascript/40-world/31-story-objects.js` and its manifest registration.
- Extended: items registry, existing inventory, central and lower-district
  trade, forge job/sector resolution, district result display, conversation
  rendering and provider wiring, and the workshop ground item panel.
- New: `tests/suites/story-objects-243.test.mjs`, registered in `tests/run-tests.mjs`.

## Verification and limitations

- JavaScript architecture validator and full Tweego 2.1.1 build passed with
  360 JavaScript modules and 57 required runtime assets.
- New targeted suite covers loss before discovery, independent RNG, real family
  and wallet, undisclosed savings, local gossip conditions, forge job results,
  capacity, item custody, persistence through JSON save/reload, market sale,
  return, destruction, age boundaries and language presence.
- Regression shards executed in batches and targeted slices to avoid resource
  exhaustion; reports are summarized in the delivery message. No false claim
  of a single uninterrupted all-tests run.
- The pre-existing browser smoke script still fails when it clicks the gift
  action before the modal transition lock ends. A complete human-like 45-day
  Chromium playthrough, full HTTP save/reload and Android verification are NOT
  established by this release.
- The family storyline is a pilot. Automatic discovery of other unique items,
  cross-linked racketeer debt notebooks, and public context-event echoes are
  explicitly deferred to subsequent versions.
- This work does not implement the Burners' List or alter its narrative canon.
