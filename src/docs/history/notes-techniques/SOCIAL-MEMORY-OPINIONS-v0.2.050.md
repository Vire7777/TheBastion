# Bounded social memory and NPC opinions (v0.2.050)

## Authorial rule

An event may end, be integrated into a relationship and disappear from conversational memory. What lasts is the present overall feeling, not a permanent transcript of all squabbles, jokes or favours. Unresolved obligations, facts already learned by the player and extraordinary events are different categories and must retain their own protection. A rival may matter deeply despite resentment.

## Single system and boundaries

- The existing `SocialFabric021.stream("opinions050")` stores `pairs` as ordered `speaker>subject` keys, never a symmetric shared verdict. This stream is versioned, serializable and small (2 receipts per pair, max 360 pairs).
- `NPCOpinions050.note(record)` is subscribed to the one EventLedger, accepts only an allowlisted, authenticated two-actor real event, and adds a small time-limited firsthand receipt. It does not alter NPC relationship scores or world RNG.
- A day-3 quarrel and day-8 reconciliation can expire or be displaced by a day-12 loan and day-18 repayment. At day 20 a speaker with positive current trust may tell the player that the other resident repaid them without dredging up the earlier fight. At a later day, even the loan anecdote disappears, leaving only the overall opinion.
- Interest and resentment are distinct. Opinions are first-person and directed; aliases or NPC identifiers alone do not count as known names to the player.
- Relevant major historical events are not purged globally by this new feature. Quest, archive and Bruleurs obligations are not inferred as routine rumours.

## Player interaction

1. Open a conversation with an actual present resident.
2. Choose the existing discussion-topic action `opinion050:open`, labeled in the current language.
3. An input appears inside the same modal. With fewer than 3 normalized characters, no suggestions appear.
4. Three or more typed characters display up to 20 matching known full names. More typing filters the list. No unknown name is leaked by listing or guessed ID.
5. Clicking a result dispatches `opinion050:target:<id>` through the existing ConversationProviders / EventLedger preparation and `GameModal.openConversation` rendering path. Nothing is committed as player knowledge merely by typing.
6. The character expresses current feeling, possibly with the latest real anecdote; they may refrain from elaborating according to trust and personality. The back action returns to the conversation without losing its normal controls.

## Data and expiry

- Minor quarrel 9 days; reconciliation 15; care / aid around 18-34; loan 32; repayment 30; theft or major wage betrayal 38-40. These are implementation defaults, not universal laws of human recollection.
- Only the latest two (still current) receipts per **ordered pair** are kept. Outdated receipts are removed every five days and filtered on read.
- Ledger compaction for the selected mature social event families is more conservative (45-110 days), and only when there is no player observation/task/player involvement. Records can be removed from both the archive and the ring; processed IDs are retained for exact-once gameplay.
- The contents of SocialFabric, the actual historical ledger and the NPC social links must never be merged into another parallel subsystem. Future additions should add known event types to `NPCOpinions050.KINDS`, not make a second independent memory model.

## Audit requirements

- Confirm player-known facts and quests survive compaction, relationships still make sense after reminders expire, and the current NPC can give a different view from the subject.
- Confirm a repayment is neither invented nor called complete when an active unpaid balance remains.
- Benchmark the **same deterministic seed** before/after, sampling every 20 days up to J300. Distinguish raw state JSON, compressed single-state data, whole SugarCube save containers and multi-slot localStorage usage.
- Test native HTTP F5 and Android/WebView separately before claiming them validated.
