# SOUPIR: The Bastion — Causal interventions v0.1.232

Base: complete v0.1.231 source archive. Save format: v3 (unchanged). No source, manuscript, book, audio or illustration removed.

## Gameplay improvements

- `NarrativeOpportunities`: actionable cases now include existing wage withholding, coerced services, real bunk withdrawal threats, secret-related threats, loans and quarrels. Available responses are contextual rather than a universal six-button menu. Existing debt can be partly repaid by a real transfer; a quarrel can be mediated with actual changes to participants' relations. These actions consume actual game time.
- Investigation: an evasive witness is no longer a permanent dead end. The other involved adult may be questioned, and the first may be approached again on a subsequent day. The distinction between hearsay, personal accounts, and grounded evidence remains; no secret or hidden truth is automatically given to the player.
- `ResidentEchoes`: a subset of already-public social rumours travels over several days to the central square and communal restaurant. Privately held facts and secret threats do not become public solely because of this mechanism.
- `NPCAutonomy`: a resident who received actual player financial support may, after several days, independently support a close adult via an existing social bond, transferring real tokens where possible or performing a recorded `solidarity` act. This is an adult-to-adult, causal, contingent act in the regular autonomy cycle, not an automatic player reward. Participants and reasonEventId are recorded, making consequences verifiable.
- Personal recollection: in a later conversation a supported resident may recall the player's original gesture, including its actual day and amount, for up to 65 days. The pertinent private causal record remains available in the ledger without turning it into an automatically revealed public story. Narrative text was added in FR/EN/ES/HU.

## Validation

- Tweego compilation and 349-module JavaScript manifest passed. Complete suite first pass: 986/986 tests across four exhaustive non-overlapping shards. After strengthening the loan and quarrel assertions, the nine specific v232 tests passed again. A second attempt to rerun all four shards concurrently exceeded this environment's time limit: two shards completed, the other two were interrupted; this does not invalidate the earlier exhaustive run but is **not** a second exhaustive pass.
- Chromium/SugarCube interactive tests succeeded for the real narrative opportunity / notebook workflow and residents' overheard conversations.
- Same-save, same-seed causal test on three controlled seeds: help vs ignore, thirty consecutive days of the real social-autonomy engine, different adult-to-adult acts and a later spoken recollection.
- Natural 130-resident worlds, two separate seeds: choose the first organically occurring wage-pressure case, fork the identical v3 saved state, offer the same cooperative testimony in both branches, help in one and leave it alone in the other, then run 30 consecutive days of the actual NPC autonomy engine. Both worlds showed a different subsequent NPC act linked to the player's original help, and a day+30 spoken recollection. See external audit `/mnt/data/bastion_232/rapport-causal-v232.md`.
- **Scope limitation:** the counterfactual audits use daily genuine NPC autonomy and real social ledgers/economy, not the entire 15-minute-step survival of the player for 30 days. The discovery and cooperative witness are controlled to isolate the action and are not a measurement of spontaneous availability in an unassisted full game. A third natural world was not completed because of resource limits. No Android or persistent browser F5 test is claimed.

## Follow-up

Test unassisted full-survival sessions for frequency of accessible opportunities, natural routing of rumours and character locations; monitor save growth and duplicate ledger records. Observe whether the recalled support stays naturally varied and whether altruism can cause resentment as well as gratitude in later releases. Save format remains v3.
