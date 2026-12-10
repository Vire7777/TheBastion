# SOUPIR: The Bastion — v0.3.64 CANDIDAT

Base exclusive: full v0.3.63 candidate source. The eight official player expedition departures now launch the hex or convoy field engine directly. The TEST laboratory remains independent. Background NPC voyages and already-started legacy expeditions use their existing resolver. The departure calendar, enrollment, real roster, existing salary/reward table, official reports and political registry are retained.

## State and actual consequences

- The official run stores a JSON checkpoint `expeditionYard.activeRun.field364` after each accepted field or dialogue action; the map lookup, sets, peer relation map, pending conversation and actor identities are reconstructed on load.
- Actual roster and manifest difficulty are used; effective skills are captured at departure. No simulated crew is used for official missions. A field run locks normal gameplay; saved passages reopen the expedition.
- Local decisions do not advance the global clock separately. Actual elapsed time is applied once at return. Hunger, thirst and fatigue remain protected; stress, skill XP, wounds, illness and lost items can have real effects. The new duration conversion (65% of official estimated hours plus field hours, quantized to game-time units, minimum one hour) is a provisional tuning decision.
- The field outcome selects the existing official payment and reward bands, rather than a new economy. Immediate abandonment before field work grants neither salary nor rewards. Field resource units and cargo percentages are outcome measures, not an additional personal inventory grant.
- The official named-captive/diplomatic transaction runs once before the world advances across collection deadlines. Crew casualties, temporary absence and bounded relationship changes are reconciled on actual resident IDs at return, preserving existing protected-resident and secret-link safeguards. A protected resident selected as dead becomes missing instead. A failed field return is reconciled as an emergency return; a full new player death/rescue system was not introduced.
- The return report contains a compact field journal, companion dialogue and crew outcomes. The field controller guards stale buttons, duplicate conversation choices and duplicate completion.

The 26 canonical scenes, 79 choices, quiet stories, personality/biography/politics/relationship system, four languages, all 13 convoy environments, source books, living stories and existing artwork/audio are preserved. No unrelated balance changes.
