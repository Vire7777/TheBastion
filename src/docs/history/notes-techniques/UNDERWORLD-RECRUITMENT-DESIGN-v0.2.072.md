# Underworld referral design, v0.2.072

**Intent:** a criminal organisation should judge the player's character, judgment and relationships before granting a meeting. Discovering a name is not sufficient. A player should not have to guess a single correct response or pay a mandatory bribe. The recruiter is always a real adult NPC present at the bar.

### World integration

* `UnderworldCareer069`: existing boss, ranks, meeting, clock, social ledger and missions.
* `UnderworldEthos071`: actual gang members in the bar and smuggler recognition.
* `UnderworldRecruitment072`: stage machine for three tests, occupation knowledge gate, actual patron conversations, persistent memory and callbacks.
* `NPC` and `ConversationProviders`: normal work disclosure and dynamically offered local dialogue options; this scene takes priority only when active.
* `Economy`, `SocialActions`, `FightMinigame`, `EventLedger`: actual transfers, relationship changes, resolved player fights and traceable history.

### Test outcomes

| Scenario | Typical good path | Alternative and consequences |
| --- | --- | --- |
| Fee scam | Refuse the bribe; pass additional persuasion if the contact is suspicious | Pay an expensive real fee; recruiter lies; expose or challenge them; fight to earn immediate audience; leave or fail |
| False debt | Question the worker and reject a claim without evidence | Blindly threaten worker: trust/respect decrease and no referral |
| Informer rumour | Resist the order to name an innocent patron; pass a social check | Name a real, known patron without evidence: personal betrayal and no referral |

### Invariants

* No introduction if no living adult contact is physically present, or if occupation is not known for an ordinary player.
* Former smugglers can read known mafia affiliation from their already-existing character knowledge only; unrelated NPCs are never omnisciently tagged.
* Contacts can reject the player; trials do not automatically succeed and can be attempted on a later night or via a different member.
* Wallet deduction occurs once, and cannot be created again with repeated clicks or reloading the same stage.
* Victims, bartender, accusers and mafiosi are persistent actual NPCs; fabricated names and households never substitute for them.
* The boss is the same character as housing racket; meeting is separate from membership. After a fight win the referral can be honoured immediately.
* The STANDARD V1 simulation protocol and source novels are immutable. No changes to Burner nominations or the underworld mission hierarchy.
