# SOUPIR: The Bastion — Relationship Imprints (0.2.048)

## Design intent

A resident can loathe someone and still be profoundly attached to their presence. Approval, grievance and **importance** are independent. The loss of a familiar rival can produce relief, anger, guilt, indifference, unexpected missing, or two incompatible feelings at once. No feeling is mandatory, and a later response need not be redemptive.

## Implemented gameplay scope

This milestone **implements** the model in the YouthLives209 peer stories. The `setup.RelationshipImprint048` numeric profile and deterministic choice functions are reusable in adult narratives, but **adult disappearance dialogue is not yet wired** into this feature; existing adult grief, kinship and crossed-biography systems are unaffected.

When a real youth is taken by the Burners, their unfinished joint episode is interrupted. It does **not** continue for the taken youth and the game never establishes that the abductee died. Before the BurnerPopulation200 archive strips social links from the departed resident, `YouthLives209.captureBeforeCompaction` snapshots the other child's affection, grievance, importance (roles plus actually recorded peer incidents), empathy and aggression. The snapshot includes **no invented friendships, encounters or people**.

The surviving child can have an immediate response, a separate private moment four days after the recorded selection, and another reflection eleven days later. Each is selected by a keyed, seed-stable draw from complete FR/EN/ES/HU responses. A former enemy can miss the person, feel satisfied, be conflicted, regret unfinished business or remain unmoved. The second response may either repeat the original stance or change it. An ordinary cooperation episode does not acquire fictional daily fights just because the person feels conflicted.

All reactions have explicit actor identity (`survivorId`) and only the survivor is an actor of their follow-up EventLedger records. No NPC is added. The player's knowledge is granted **only after** the correct testimony is inserted into the dialogue interface; button previews and rumors are not firsthand observations. The reaction snapshot is stored with the bounded youth episode state and is removed with the normal episode retention policy; durable event facts remain governed by EventLedger.

## Validation / limitations

- Relational tests cover hostility together with attachment; low vs high relationship importance; taking a character before a normal episode outcome; presence of both sides of a link before compaction; both follow-up records, non-forced trajectories, save/reload stability; translation coverage, display-gated knowledge and unchanged world RNG.
- Four languages were authored, but no complete review by four native speakers is claimed.
- `RelationshipImprint048` is not a free-form language model. It chooses among authored human lines; different NPCs can still sometimes choose the same line. The next quality step would be finer individual voice variants grounded in larger histories, rather than more arbitrary emotional labels.
- This feature does not imply the missing person is dead, coming back, or rescued.
