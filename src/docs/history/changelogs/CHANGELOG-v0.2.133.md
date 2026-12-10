# SOUPIR: The Bastion — v0.2.133

- Map: only the current position is highlighted and explained in the legend. All 13 districts remain navigable; the current-position marker now uses the former accessible-marker colour. Other districts are not mislabelled as a special availability state.
- Rummaging: the four repeatable 15-minute sites (warehouses, forge, mycelium presses, expedition yard) now use exactly the same success formula: 16% base, +11 percentage points per Observation level, +24 with Artistic Mind, capped at 88%.
- Expedition-yard loot still consists of mechanical parts, silent radios and dead black-glass telephones; site-specific weights remain unchanged. This does not create tokens or replenish merchant stock.
- Removed the Lower District junk-room scavenging action entirely from gameplay. The junk shop and ordinary interactions remain intact, and legacy save counters are ignored. Compatibility stubs return no result for frozen historic test runners.
- Updated targeted regression tests and the map/junk-room browser checks for the four-site model.
- External audit of v0.2.128 reviewed separately; its unrelated gameplay issues are not silently marked fixed by this patch.
