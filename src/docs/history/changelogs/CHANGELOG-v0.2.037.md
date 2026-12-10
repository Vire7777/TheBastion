# SOUPIR: The Bastion v0.2.037 - Scarcity and intertwined lives

Source: full v0.2.036. Version increment: +0.0.1.

## Material incidents now generate restrained social consequences

- An **actual existing** unsafe-food batch or water failure can prompt a **single local social encounter** among two existing, mutually linked residents of the affected neighborhood. This is not a separate quest engine or a citywide storyteller.
- A resident may share **one actual unit of food or water** with a connected person. The resource is debited from the giver and credited to the recipient, within the real NPC-economy stock limits. A resident may instead support somebody without material exchange.
- A resident may accuse someone of aggravating the shortage **without proof**. The accusation is a social fact, not proof that the accused caused the infrastructure fault or contaminated the food. The physical cause, previously fixed in EventLedger, never changes.
- An opportunistic **adult-to-adult** transaction may transfer one real ration/water unit for two real tokens; its stock, wallet and age preconditions are checked. It is not an invented item or reward.
- One optional delayed aftermath may develop between the same people: lingering resentment, cooling down, or gratitude. There are no infinite reaction loops or guaranteed player-visible stories.
- Participant eligibility requires an **existing social connection and common physical neighborhood**; at least one participant must have been affected by the material incident. Children and adolescents can appear in suitable nonsexual aid and blame incidents. Money-pressure sales remain restricted to adults.

## Actual discovery, skills and memories

- The two participants can tell **their own accounts** if the player meets and talks to them locally. Testimony uses the same ConversationProviders render gate and the same EventLedger knowledge boundary as previous updates.
- Each speaker has a durable, event-specific receipt, so hearing the second account cannot erase or repeat the first one. No actor's name or story is taught to the player on preview, cancellation, or from the wrong interlocutor.
- After hearing a firsthand complaint, the player may **try to change that person's opinion**, using Persuasion, Empathy and Reasoning. Even successful advice modifies only the **listener's** view of the other person. The other person is not magically informed and their relationship is not automatically repaired.
- Social links, relationship impacts, individual NPC memories, the originating incident and any later outcome all remain in the **single SocialFabric021 + EventLedger** architecture. No new persistent WorldState root, producer, task subsystem, character, global reputation bonus or scripted story announcement.
- New dialogue and actions use the existing four languages: FR, EN, ES, HU.

## Deliberate limits

- These incidents can go unreported; a player who never engages with the relevant inhabitants may learn nothing about them. Time, work schedules and survival are unchanged.
- The citywide water distribution network, player-owned inventory and other sources of poverty or conflict are not redesigned here. The new social events are caused only by real material incidents.
- No guarantee is made that every disaster generates solidarity, an accusation, an opportunistic sale or a later reconciliation.

## Verification scope

- New tests cover actual shared stock and wallets, preexisting social ties, actor ages, fixed physical truth, two independent heard accounts, wrong/cancelled dialogue, skill-based advice, individual rather than telepathic changes, water/food parity, once-only events and non-omniscient autonomous simulation.
- Commercial build, test shards, long-world checks, browser smoke and archive integrity are reported in the separate v0.2.037 QA report after execution.
