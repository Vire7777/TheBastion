# Semantic state access

`State.variables` and the five domain `.root()` methods are implementation details of
`10-core/00-state-access.js`. Gameplay modules must not call them.

Shared concepts use semantic APIs:

- clock: `WorldState.currentDay()`, `currentHour()`, `currentMinute()`, `setClock()`;
- position and work: `locationId()`, `setLocationId()`, `employment()`, `setEmployment()`;
- economy: `Economy.tokens()`, `canAfford()`, `pay()`, `credit()`, `inventory()`, supply helpers;
- player condition: `PlayerState.health()`, `changeStress()`, and the other condition accessors;
- residents: `NPCState.population()`, `personById()`, `setCondition()`, `markDead()`.

Subsystem-owned records may use `domain.record()` inside complex initialization. This is
not the raw save object: it is a dynamic proxy that resolves top-level semantic identifiers
through `StateAccess.KEYS` and follows SugarCube state replacement after loading a save.
Renaming a persisted top-level key therefore requires changing the central key map and a
state initialization, not every gameplay module.

The manifest validator rejects:

1. direct `State.variables` access outside the gateway;
2. domain `.root()` calls outside the gateway;
3. direct property chaining from `record()` instead of a semantic API or an explicitly local subsystem record;
4. assignments to semantic getters such as `Economy.tokens() += value`; mutations must use `pay()`, `credit()`, `set*()` or `change*()`.

`record()` remains a transitional tool only for complex `ensure()` routines.
Every remaining use must carry an inline `state-record: ensure` marker;
the validator rejects unmarked uses. Shared cross-system concepts must use named semantic functions.
