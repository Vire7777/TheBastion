# SOUPIR: The Bastion v0.2.038 — Decisions that outlive a shortage

Base: entire v0.2.037 source, strictly +0.0.1.

## A third, conditional moment in a real social relationship

- A scarcity incident (spoiled food or unsafe water) may already lead to a local encounter and one aftermath. Under additional conditions, **the same two existing inhabitants may make a later practical decision** instead of simply receiving another relationship score. The chain retains the original physical incident as its EventLedger thread, and the later decision points to the preceding aftermath.
- **Returned help:** an earlier recipient may later give an actual unit of food or water back when the initial helper is short, provided the recipient currently has enough and still has a positive relationship.
- **Continued support:** the first helper may share another real unit when hardship persists and reserves permit.
- **Practical amends:** after an unsupported accusation has cooled, a remorseful accuser may actually share a unit with the person accused. Acceptance does not prove forgiveness.
- **Refusal to help:** a resident with enough spare stock can refuse a request from someone with whom a dispute persists. No fictional transfer is generated; directional resentment can worsen.
- **Workplace distance:** adult colleagues who genuinely share a workplace may keep their distance following a shortage dispute. The event changes actual persistent social relationships; it does **not** silently cancel a shift, withhold wages or alter workplace production.
- Choices are contingent on *current* stock, directed relationship, real neighbourhood, elapsed days, participant availability and, where applicable, occupation and age. **One** possible third moment per material origin, never an infinite chain. Nobody must have a third moment.

## Shared social engine and knowledge boundaries

- Same SocialFabric021 day hook and EventLedger records, same NPC personal reserve stock, health, live population, and participant-relation graph. **No new WorldState root, new engine, invented NPC, or quest marker.**
- Also fixes a gap found while implementing v038: historic `npcLink` EventLedger effects accept only adult-adult pairs. For these material-social encounters, the shared social fabric now applies appropriate *nonsexual* peer relationship changes when one participant is a minor, without applying adult effects twice.
- Adult-adult work-related distance is age restricted; nonsexual aid and resentment are available to minors and adults where context permits.
- Participants may describe the new decision in FR / EN / ES / HU, using the existing v037 two-sided dialogue receipts and render-only observation. A player's ignorance of the first event is possible and legitimate. The other person does not learn what the player heard, and a dialogue preview is not player knowledge.

## Constraints and verification

- The same incident may simply end, or its participants may change their minds because of circumstances and relationship shifts. No fixed number of discoveries, daily social interruptions, or free money is introduced. Work and conversation times remain unchanged.
- Tests exercise direct and reverse stock transfers, genuine help refusal, adult-only coworker tension, mixed-age relation consistency, exact EventLedger thread, deterministic bounded autonomous progression and spoken-dialogue gating.
- Commercial compilation and regression/browser/simulation verification results are recorded in the v0.2.038 QA report.
