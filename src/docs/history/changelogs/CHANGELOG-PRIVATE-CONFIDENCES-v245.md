# SOUPIR: The Bastion v0.1.245 - Private confessions and remembered decisions

## Scope

- Based on the complete v0.1.244 `src/` tree. `src/version.json` is the only game-version declaration; save format v3 stays unchanged.
- This is the last planned discovery tranche before the author's joint v245 audit with Claude. The Burners' List is NOT implemented.
- It adds private conversations about existing adult debt or professional/personal leverage. It does not fabricate an unpaid debt, a threatening superior, a creditor, or an underlying social-history event merely to give the player a conversation.

## Discovery from existing causes

- New module: `javascript/50-npc/57b-private-confidences-245.js` (`setup.NPCPrivate245`), registered as `npc.private-confidences-245` in the JavaScript manifest.
- Sources are a living adult resident's outstanding debt with a referenced, still-recorded source event, or a still-pending PowerLevers pressure (`wagePressure`, `bedThreat`, `secretThreat`, `serviceDemand`) with its original EventLedger record.
- A plea can follow ordinary `bastion` or `wellbeing` conversation topics, or interrupt the player's attempt to end a conversation via existing `ConversationProviders.beforeLeave`. A refusal to listen is possible.
- The trigger considers urgency, shortage of cash, trust, fear, and the NPC's conversation session. A high-urgency debtor can ask someone they distrust. An offer is not marked as heard while it is only a preview.
- Distinct temperaments affect the hesitant introduction, and conversations progress through request, first account, and an optional explicit naming of the creditor or aggressor. The player cannot learn the other person's name from an unopened option.
- A visible named account may corroborate a victim's Council complaint through `NarrativeOpportunities`; it remains an interested party's testimony, not public gossip or an established finding.

## Player choices and persistence

- After listening, the player can ask for the name, offer up to three real tokens, promise support, side with the person applying pressure, demand money for silence, make an adult-only non-graphic coercive intimate demand, or refuse involvement.
- The adult coercion branch follows the author's revised editorial addendum (`EDITORIAL-AUDIT-ADDENDUM-v242.md`): coercion is explicitly NOT consent, is not a romance/intimacy system, and never involves minors. It records durable fear/resentment; the victim may resist. No sexually explicit scene is created.
- Money is moved through existing economy/NPCEconomy facades. The same private decision cannot execute or pay twice; the resulting record is linked to the actual source event.
- The resident retains a `NPCMemory` entry. Later conversations may display distinct recollections according to their experience and temperament. A recollection counts as heard only after actual text display.
- The private source is not published as a rumour. An adult superior is not granted knowledge of a confidential discussion by omniscience.
- French, English, Spanish and Hungarian wording is included. Adult checks are repeated at both dialogue preparation and action execution.

## Integration / compatibility

- `40-world/11-world-conversation-ui.js`: integrates new requests after eligible normal topics and confirms displayed testimony and memories.
- `50-npc/57-narrative-opportunities.js`: admits a personally heard, named allegation as a Council questioning source without silently promoting it to an existing public rumour.
- `50-npc/53j-npc-story-voices-239.js` and `50-npc/53k-npc-lived-reactions-240.js`: avoid mixing generic spontaneous testimony/reactions into an already active private-confession branch.
- The previous 5-percent contextual-event trigger, public scenes, existing rumour follow-ups, 60-day social simulation, StoryObjects, lost plush and debt notebook are preserved. No independent second social-history generator is introduced.

## What remains to be audited

- This version has not completed a 45-day browser playthrough, a 60-day four-world comparison, or an HTTP-origin save/reload browser test in this environment.
- Claude should measure actual frequency/quality of private disclosure and whether legacy spontaneous stories are crowded out. The availability and source-age windows can make some stories difficult to encounter.
- The user-approved Burners' List remains specification only; the six dated testimonies / two heard chains / sanction heard / M3 target requires comparable whole-game observation before that development begins.
- Restricted/unresolved audio licences still block commercial publication; this is a development source delivery.
