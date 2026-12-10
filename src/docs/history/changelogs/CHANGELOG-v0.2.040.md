# SOUPIR: The Bastion v0.2.040 — Public life, genuine gatherings and a canon bestiary reference

Source baseline: full v0.2.039. Increment **+0.0.1**, no save migration required during development. This release introduces **collective public events**, not another quest engine. It addresses the author's distinction between ordinary private biographies and events sufficiently public to involve a crowd. This is a first tranche of the wider 18-theme diversity plan; the ten proposed private-family categories are classified but **not yet independently implemented by this version**.

## Public gatherings and direct participation

The existing ContextEvents/PublicEvents engine now supports **eight scheduled kinds of public gatherings**, each with distinct bilingual/multilingual authored descriptions and choices, plus a ninth, sudden phenomenon. Each is tied to a real day, hour, venue, existing residents and an optional player intervention:

1. **The Council on Stage**: a satire of Council speeches and privileges in the Central Square. Mixed spectator opinions are grounded in real individuals' risk tolerance, fear and institutional affiliations. The first performance is scheduled for Day 8 at 18:00.
2. **An Evening of Shared Customs**: an encounter between established residents and arrivals in the Lower Districts.
3. **Insect Keepers' Exhibition**: a contested demonstration in the Insect Works, with different views of keeping and handling specimens.
4. **Petition in the Square**: public disagreement over working conditions and provisions. A petition alone does **not** create a law or an automatic Council sanction.
5. **A Shared Repair**: communal work in the Forge/Workshops, without inventing a new building or permanent material stock.
6. **Maps Under Dispute**: returning porters discuss provisional route sketches at the Expedition Yard. The event does **not** fabricate a safe new path outside the Bastion.
7. **A Voilard on the Wall**: a previously documented *The Bastion* game-original animal can be watched and argued over. This creature is **not** credited to the Haven patch.
8. **Dispute at the House of Assemblies**: rival established cults disagree about the Bourdon. Cult names are taken directly from the game's canonical assembly translations.
9. **When the Hum Stops**: an exceptionally unusual **unannounced** period without the Bourdon, interpreted differently by cults and neighbours. Its physical consequences reuse the existing HumActivity system; the ambient Hum sound is suppressed while the vibration is actually absent, then restored. No cosmic explanation is asserted as true.

All nine themes run through the existing gameplay engine (ContextEvents, WorldTimeHooks, Rumours, Tasks, EventLedger, NPC schedules, SocialFabric021) without a new root or new inhabitants. A normal player can miss an event completely. Several events may be reported after the fact, but no direct experience or dialogue is fabricated.

## Gazette → optional diary → actual scene

- An actual scheduled event is published as a real Rumours fact, with venue, day and clock time. It may appear in the 3–5-item Gazette and can be learned from a directly heard street notice. Reading an article or hearing the notice actually **displayed** is required to add the optional dated commitment to the journal. A candidate rumour, a scheduler tick or a Gazette preview does not teach the player.
- The optional rendezvous appears in the existing Tasks calendar; it is not a mandatory quest. An event missed because of time, location or player choice does **not** cause a failed quest marker.
- At the correct hour and place, **the real contextual event engine** opens an interactive crowd scene if physically present NPCs exist. They are not teleported or fabricated. Watching, leaving, supporting and contesting have distinct outcomes and optional skill checks. Divisive gatherings create genuinely divergent local opinions; there is no universal reputation bonus.
- Following a public satire or the anomalous silence, a *real* newspaper recap may circulate after the incident. It teaches only the historical fact publicly reported, not private hidden motives, player participation or unobserved decisions.
- Unattended gatherings proceed and conclude through WorldTimeHooks and EventLedger, with residents affecting other residents. No event is forced to be discovered and no specific number of stories is promised.

## Canon and cross-project life forms

Permanent source references added:
- `src/docs/history/notes-techniques/BESTIAIRE-TRANSVERSAL-SOUPIR-HAVEN.md`
- `src/docs/history/notes-techniques/PLAN-DIVERSITE-PUBLIQUE-PRIVEE-v0.2.040.md`

The provided attachment `Soupir_In_Search_Of_Haven_patch_v0.0.158(1).zip` is a **Godot camp UI patch** with building illustrations and two scripts, **not a bestiary**. The reference file explicitly records that no additional Haven creatures can be verified from this patch. It distinguishes novel canon from earlier Bastion game-original life forms and prevents future assistants from treating invented species as source material. A full Haven build or actual bestiary files will be required for faithful additional species.

## QA expectations and limits

- Keep all original novels, translated English books, covers and 66 OGG audio assets unchanged.
- Dedicated Node tests cover Gazette-to-calendar knowledge, real scheduled crowds, true venue/hour, diverse opinions, optional participation, missed sessions, secret Bourdon silence, language copy, retrospective reporting and all nine autonomous public categories.
- A dedicated real-Chromium test clicks a real Gazette article and a real public scene on the compiled SugarCube HTML and checks the effects and a simulated sudden Hum silence; generic browser smoke and full regression run separately.
- **Not in v0.2.040:** private story implementations for all ten other themes, real additional Haven fauna (the archive lacks it), persistent construction works, a new governing law after the petition, a complete new expedition route, or an Android/WebView certification. Do not describe them as shipped.
