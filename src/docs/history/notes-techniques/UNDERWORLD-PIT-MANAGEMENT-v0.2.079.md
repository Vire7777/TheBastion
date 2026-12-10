# Underworld insect pit management — v0.2.079

The clandestine insect pit remains a component of the same mafia as the lower-district bar and the upper-district gaming club. Its manager is an existing adult mafia member below the boss and deputy. A player at mafia grade 2 or 3 may request operational responsibility after a real meeting and social trial. The deputy does not automatically manage the pit.

## Decisions and consequences

- Policies: discreet / balanced / spectacle, changing customer traffic and exposure.
- Upgrades: real timber/metal/cloth purchases for benches, reinforced cages, curtained access, insect welfare. Levels 0–2; costs, benefits and maintenance are all explicit.
- Staffing: recruit actual living adult NPC caretaker or guard; pay real wages from the shared mafia treasury.
- Suppliers: player may buy real market/workshop stock and carry materials to the actual pit, or hire an existing mafia courier for extra pay and two-day delivery with risk.
- House operations: bets by real audience members, costs, theft, petty disturbances, injuries, suspicion, rigging, bribes, inspection fines and raids. A raid can close the pit and blocks new fights and bets, including for a non-supervising player.
- World continuity: closure due to the unrelated serial-killer story remains respected; neither manager nor pit staff is spawned or teleported merely to show a panel.

Persistence record: `underworldPitManagement079`, with bounded order/event history, no save-format change. Four-language strings in `68-insect-pit-copy-*-079.js`. Test suite `underworld-insect-pit-management-079.test.mjs`; browser focus `--focus pitops`.

## Limitations

This is a focused management module, not a full tycoon. The main pit fights and their odds remain the pre-existing InsectWorks code. The upper-city gaming club and its deputy do not inherit the pit management role. This release is not a full native Android/F5 validation.
