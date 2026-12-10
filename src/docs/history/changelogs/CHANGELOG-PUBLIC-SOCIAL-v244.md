# SOUPIR: The Bastion v0.1.244 - Public social echoes and debt notebook

## Version / scope
- Base: complete v0.1.243 source. Version: v0.1.244 in `src/version.json` only.
- Save schema v3 retained. Complete `src/` archive, not an incremental patch.
- No implementation of the Burners' List, new adult-confession depth (v245), or new sexual content.

## Public social encounters through the existing 5-percent events
- One new regular `ContextEvents` / `PublicEvents` definition: `resident_public_echo_244`.
- The *existing* 5-percent `context-event-trigger` channel and its check opportunities are unchanged; there is no extra 5-percent roll.
- A candidate requires an actual, already-committed `EventLedger` record of `quarrel`, `theftConfrontation` or `rankChallenge`, from an earlier or current day (max five days old), with both real adult protagonists alive and co-present in the same public district.
- The visible event is a new manifestation of that old tension, NOT a retroactive sighting of the original quarrel, theft or challenge. The player sees an argument or challenge in progress, not its secret origins.
- The player may watch, take either side, try to calm the dispute, or walk away. Changes to their relationships persist, and the action is single-use.
- The observed public confrontation is linked to the original event by `reasonEventId`; the hidden original record remains unknown unless discovered through another legitimate channel.
- Event weighting keeps the new family near or below 25% of the available context-event pool when other eligible events exist. Existing contextual events remain available.
- Only adult-visible social deeds are eligible; private exploitation and intimate acts are excluded. No scene featuring children is added here.

## Extortioners' physical debt notebook
- Reuses the authoritative `StoryObjects` registry from v243. One item instance has exactly one physical holder: a gang member, the ground, the player or a merchant.
- The notebook may be prepared only if the three gang members or an already linked adult associate have **real, recorded and still unpaid debt claims** against existing adult residents. No debts, cash transfers or new borrowers are created to reward a player victory.
- The notebook snapshots up to three existing names and claimed amounts. Those entries can later be old, incomplete or disputed: a written demand is not the same as a verified debt.
- After a genuinely successful extortion fight, a separate keyed 55% roll may cause the holder to drop the book. If the player's bag has room, it is collected; otherwise the object persists on the lower-district ground.
- Reading the notebook in inventory teaches the player the *contents of that document*, not the ledger truth or the correctness of the listed loans.
- Reading opens a targeted, optional question when speaking to each listed debtor; their answer may be guarded or contradict the book, and is recorded only after the text has been rendered.
- Sale transfers the physical item to the merchant; discarding returns it to the ground; no ghost duplicates or repeated loot are intended.
- The notebook is not guaranteed to exist in every generated world or every extortion encounter.

## Technical
- New JS: `40-world/32-debt-notebook-244.js`, `40-world/38-public-social-244.js`.
- Existing JS modified: StoryObjects generic token and rendering, conversation display observation hook, lower-district extortion fight and casting.
- 4-language texts supplied (FR/EN/ES/HU).
- New regression suite: `src/tests/suites/public-social-notebook-244.test.mjs`.
- Existing RNG for social autonomy and public trigger untouched; additional draws use separate keyed channels.

## What these changes do NOT guarantee
- The notebook is an uncommon case because a genuine eligible debt must already exist before a suitable extortion encounter.
- Public encounters can be absent for days: real adults must still be together at a suitable location, and the existing 5-percent public trigger must fire.
- Browser playthrough and 45-day narrative coverage remain for the joint v245 audit with Claude, at the author's request.
- Commercial release remains blocked by unresolved/restricted audio-source rights.
