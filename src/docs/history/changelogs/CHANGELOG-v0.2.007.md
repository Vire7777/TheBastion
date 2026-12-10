# SOUPIR: The Bastion — v0.2.007

**Basis:** full `src/` tree of v0.2.006. **Focus:** corrections identified in Claude's 29 October v0.2.006 audit, notably R1/R2/R3/R6/R7/R8, convoy integrity and continuity of living histories. No new economic simulation, population quotas or Burner policy. This remains a development build; inter-version save compatibility is not a release requirement.

## R1 — kinship repair, without transitive family mergers

- `NPC.reconcileCoreFamilyIds` no longer treats the complete sibling/spouse/parent social graph as a single undifferentiated family. The function now adjusts a minor child's affiliation only from **explicit, reciprocal parent-child links** and an age-appropriate parent. Adults' unrelated households are not merged.
- A Burner abduction no longer assumes that adults sharing a `familyId` are the abducted child's parents. Mourning applies only to separately recorded direct parental, sibling, child or partner relationships. The impact on parents of abducted children remains high, but unrelated adults cannot receive a fictional “my child” bereavement.
- New regression tests cover chained sibling/spouse links, direct relatives and false parent claims. A fresh-world long audit is included in QA.

## R2/R3/R7/R8 — personal voices and story chronology

- First bereavement speech uses the actual translation keys for spouses, siblings, children of abducted parents and parents; later variants remain available.
- Biographical crossings prioritize existing **first-person, role-specific testimony**, preserving the real actor/recipient of care, conflict and recovery events. Names are integrated in the sentence rather than added as ungrammatical afterthoughts, with disclosure only when words are actually rendered.
- When an older loan record identifies exactly one known counterpart but omits an explicit `targetId`, its safe first-person account can name that counterpart in all four languages.
- Crossings and episodes may not both narrate a fresh biographical event for the same resident on the same day. The ordinary follow-up question no longer leaks the existence of an undisclosed sequel simply by appearing in the menu.
- Corrected some French narrator gender agreement by avoiding grammatical assumptions. New generated first and last names may not be identical.
- The flaky asynchronous `biography-crossings-248` test now awaits the event rather than relying on a fixed half-second timeout. Historical assertions were updated where the neutral follow-up question intentionally differs from prior behavior.

## R6 — named absences with genuine discovery

- Some actual Burner removals now produce a **named rumour** based on real loss and real bereaved relatives. Publication does not teach the player until they actually encounter the rumour.
- Bereaved relatives can, when trust and circumstances permit, speak spontaneously of a genuine lost family member during ordinary conversation. They have per-relative cooldowns and no automatic player omniscience.
- The mother of the lost stuffed toy can sometimes recall her missing child in an ordinary conversation, without waiting for the player to choose the specific plush-toy question. A tested DOM-display guard updates player knowledge only once the speech is shown.
- A surviving participant in an authored Living Story can sometimes mention a recorded abduction of a co-participant from a scene they witnessed. Such recollections are grounded in the actual story history, restricted by familiarity, and withheld until rendered.

## Burner convoy integrity

- While named captives are actually in a player-active tribute convoy, they are marked as away from ordinary district activities and cannot simultaneously behave as though still at home. Their identity stays persistent.
- Successful rescue before collection restores their eligibility; actual collection removes uncaught names. Too-late rescue requests produce explicit messages instead of silently reporting success.
- Ordinary expedition records remain historical; removed residents cannot participate in future crews.

## Unchanged decisions / outstanding scope

- Start at **180 real residents**: 30 children, 20 adolescents, 130 adults. Weekly Burner Lists vary with diplomacy and randomness, tending over the long term toward approximately 3 children, 2 teens and 2 adults. Families arrive from outside; there is no invisible resident pool and no secretly preselected list weeks ahead.
- Previous save formats are not promised to remain readable by future builds, per the author's explicit decision during development. Legacy APK rollback (Claude R4) is intentionally deferred. Per-slot save-key separation (R5) remains possible future hardening; the existing IndexedDB recovery mechanism remains.
- Broader ambitions—independent childhood social lives, a large authored immigrant-family catalogue, full Council politics and believable discovered traces in all 50 Living Stories—are still editorial work, not claimed as completed by this corrective release.
