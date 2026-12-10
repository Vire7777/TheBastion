# SOUPIR: The Bastion — v0.2.068

Base: v0.2.067. Minimal adjustment to global achievements and a code-backed answer about proposed affiliations.

- `myceliumWater` / « Une gorgée de trop » now unlocks when the player **actually consumes OR sells** one dose of mycelium water. The text is localized in FR/EN/ES/HU. Ownership, acquisition, attempted offers, refusals, confiscation and gifts never unlock it.
- Accepted ordinary sales through `Clandestine.completePlayerSale` and paid transfers to a desperate adult through `Clandestine.giveDoseToNPC(person, true)` both emit the existing one-time global achievement receipt **after payment and item transfer**.
- The saved `clandestineState.playerSales` counter now includes successful desperate-adult sales; it is **not** increased by a free gift. It supports backfilling the badge from legitimately saved previous campaigns. The existing `drugState.substances.myceliumWater.totalDoses` source remains the consumption proof.
- No new faction membership or political office has been added. The drug/dealer networks support transactions and trust, but not player admission into a criminal organization. Council elections choose NPC residents; the player can influence votes and pursue inspector career, but not yet hold one of the seven seats. No fake achievement was added for either path.
- The global achievements record keeps the same WebStorage key, IDs and count: 23 total / 5 secret; existing badge persistence untouched. Save schema, original media and STANDARD V1 benchmark unchanged.

Validation: see `SOUPIR_v0.2.068_RAPPORT.md` and QA logs.
