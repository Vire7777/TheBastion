# SOUPIR: The Bastion - v0.1.249

Release date: 2026-10-26. Based exclusively on the complete official v0.1.248 source archive (771 source files, SHA-256 da9ea579843966ae2d7495e15b88bdd617f1ffe5a4bf9c9b935eb9c08186f0dd). This document describes implemented changes, not the author's wishes for future versions.

## Goal: make existing resident histories audible and human

This update does not add a new plot engine or a second register of world truth. Personal stories are still anchored to verifiable EventLedger records and to what each involved resident actually knows.

1. **Biographical episodes (new `50-npc/57e-biography-episodes-249.js`).** A resident with one real EventLedger thread can naturally tell the player a first-hand episode during everyday conversation. If that thread contains multiple events, previously untold chronological fragments can emerge on later days. Speaker cooldowns, story family and wording variant history are preserved in the existing WorldState save data. No memories or player knowledge are granted on preview.
2. **Optional follow-up question.** A player who already knows an incident involving the current speaker can ask whether anything more happened. This conversation action appears even if there is no later incident, so the option itself reveals no secret. When there is a subsequent, eligible first-hand event, the response can tell its next fragment and teach it to the player only after actual DOM rendering. The question returns a neutral answer if no verified sequel can be told; it does not produce an event.
3. **Two distinct lived stories in one voice.** The existing `NPCBiography248` crossing provider now selects actual episodes rather than automatically reciting only the last act of a thread, and employs grammatically complete independent sentences. The new provider can append a thematically grounded reflection based on the second documented story, without claiming an unregistered cause-and-effect link. A ten-day pair cooldown, per-speaker style variation and truthful player knowledge delivery remain. Pairing now rejects two separate events with the identical action type when that would only repeat a generic sentence instead of giving the player a genuinely different aspect of a life.
4. **Writing/editorial corrections in FR/EN/ES/HU.** Repair the former upper-case conjunction collision (examples: `Et Le jour`, `And On day`) and malformed gossip introductions. The new six episodic formulations contain differentiated warm, cautious and hard reactions, including occasional gestures or silences. First-person French and Spanish participles are corrected for female speakers where applicable. Ordinary responses now vary with NPC temperament and conversation topic, with a per-speaker wording cooldown; neither they nor the reflections fabricate new personal history.
5. **Provider integration.** Register the new module in the ordered JS manifest, without bypassing the shared conversation registry. Its display observer runs after the existing v248 EventLedger testimony observer. All testimony works through the existing single state/knowledge facades and normal conversation action lifecycle.

## Contracts intentionally preserved

- `src/version.json` remains the sole runtime source of `0.1.249` (increment exactly +0.0.1). Save format stays v3.
- EventLedger remains the one world truth; distinct stories may be juxtaposed but not falsely causally linked. Secrets are disclosed only when the speaking NPC actually knows the record and only after the answer is displayed.
- Contextual public-scene probability is still **5% per completed action**; this update does not add an extra roll. District anti-double-click and modal queue behaviour are unchanged.
- All four languages supported. No minor sexual content or altered canonical ambiguity. Matej/Maja/Jure remain fundamentally ambiguous; the Liste des Bruleurs is **not implemented**.
- The six author book editions, three covers and 57 runtime assets remain in the complete source ZIP. No official v248 source file is removed.

## Tests and honest limitations

See `TEST-RESULTS-v249.md` and `NARRATIVE-AUDIT-v249.md`. The technical release suite exercises 1,173 registered Node tests; the independent browser tests inject the genuinely compiled HTML into Chromium via CDP when HTTP origins are blocked. Fake injected localStorage and manual storage transfer do **not** amount to a native HTTP F5 persistence test. The 45/60-day narrative benchmarks evaluate what the bot actually read, not unobserved events or hypothetical dialogue.

The historical target of at least three biographical crossings per 45-day world is a **quality gate, not a score to fake**. If the final audit still fails it, the narrative consolidation cannot be declared complete merely because the code compiles.

Two known audio rights issues still block a safely commercial build: `field-market.ogg` (CC BY-NC) and `field-lower-bar.ogg` (underlying jukebox rights not cleared). This ZIP is for development.
