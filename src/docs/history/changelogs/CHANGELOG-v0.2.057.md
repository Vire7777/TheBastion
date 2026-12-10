# SOUPIR: The Bastion v0.2.057 — NPC social story continuity

Base: v0.2.056. No authored scenes, illustrations, books, audio, or gameplay world event rates replaced.

- Extended the player-known ongoing-story principle to four **existing** real-NPC social account producers: youth peer lives, private lives, material scarcity stories, and biographical social crossroads.
- Within each discussion provider, player-known ongoing threads receive a **10:8 family weight** versus never-before-heard threads. Each genuinely eligible thread carries equal weight within its group, independent of the number of other incidents. This is NOT another 5% world-event trigger and does not change daily NPC world events.
- A story becomes followed only when the EventLedger actually records player knowledge of one of its chapters. No preview, inaccessible resident, or simulated world fact creates player knowledge.
- The resident must still be physically available to converse, and the relevant participants must still exist. A different witness may first recount a different perspective of a known fact before its later chapter.
- Fixed chronological chapter eligibility for private, material and biographical stories. Rendered-dialogue acknowledgments remain per witness and exact-once.
- Removed the 30-day encounter cutoff from **player-followed youth sequels**, and retain an ended local youth scheduling record when the player still has an unheard sequel.
- Closed private episodes with undisclosed player-followed chapters survive their former 65-day local scheduler purge. Unstarted episodes are still pruned normally.
- Old unspoken events of an already player-followed social thread remain protected from the 7/18/28-day EventLedger routine purge. Unencountered routine events continue to expire normally, and exact-once tombstones are unchanged.
- Moved repeated player-followed-set construction out of the EventLedger prune loop: the set is built once per prune pass, not once per record.
- New targeted Node regressions, generic social 40-day smoke, Chromium authored-story 4-language smoke, and comparison on a v052 J90 survival snapshot.

Limitations: this version does not create follow-up encounters in the wrong district, auto-contact missing witnesses, change arbitrary other NPC story providers, certify native F5/Android storage, or claim a completed v057 100-day playthrough. One pre-existing youth-volume fixture fails in BOTH v056 and v057; see QA report.
