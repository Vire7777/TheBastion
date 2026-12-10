# SOUPIR: The Bastion — v0.2.049

**Base:** v0.2.048. **Release:** v0.2.049. Source archive is complete, rooted in `src/`.

## Adult emotional continuity

- Reuses the existing `RelationshipImprint048` model for adult relationships: affection, grievance and the *importance* of someone in daily life are separate quantities. A long-standing rival can be missed; a family member can evoke relief; neither outcome is forced.
- Captures consequential adult links **before** the Burners' archival compaction deletes the removed resident's detailed relationships. Candidate speakers are real linked residents, limited to four per selection. No extras, fictional families or random population pools.
- Adds time-separated adult testimony following a recorded Burner removal (+1, +6, +16 days). The removed resident never speaks or acts again in the Bastion; selection does not establish death.
- Extends genuine **adult private-life endings** that result in distance with two later reflections (+3 and +12 days). An estrangement is not treated as a departure or death; minors cannot become romantic participants.
- Uses personality traits, present links, recorded shared episodes, grief and grudges to determine plausible but non-deterministic emotional trajectories. Stored snapshots remain stable through saving and reloading. The selection consumes **no world RNG**.
- Exactly one EventLedger and one SocialFabric021 stream; no new standalone world engine. Knowledge is delivered only when the player clicks on and *actually sees* an individual resident's full reply. Subsequent accounts have a cooldown to prevent three scenes in one conversation.
- Twenty-five authored adult-voice keys per language (French, English, Spanish, Hungarian), plus translated action labels and notebook perception keys; concise, awkward, funny, defensive and contradictory voices coexist.
- The EventLedger can prune unobserved adult echoes older than 120 days while retaining those learned by the player, limiting long-run growth.

## Tests and scope

- Unit/regression tests include: adult enemy expressing a genuine sense of absence, normal spouse relationships, snapshot before compaction, missing-vs-rift distinction, temporary expedition absence, actual dialogue observer, save/reload, four-language completeness, no-world-RNG side effects, diary retention and no minors in the new adult arcs.
- Browser test clicks an actual adult testimony on the compiled HTML and verifies that the player's knowledge changes only after the dialogue is shown. Historic youth dialogue and other gameplay paths are regression tested too.
- This is a targeted extension to adult Burner removals and adult private-life *distant endings*, not a claim that every existing adult career event, marriage, wage dispute or confrontation now generates its own multistage emotional sequence.
- No original books, art or audio have been replaced. No new sexual content has been introduced.
