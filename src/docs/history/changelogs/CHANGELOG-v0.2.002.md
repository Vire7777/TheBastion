# SOUPIR: The Bastion — v0.2.002

**Base:** v0.2.001. **Scope:** performance and regression stabilization only; no new family storylines, political assemblies or Burner-list selection model. **Game version:** `src/version.json` (`0.2.002`).

## Performance

- `NPCState.withIndexedPopulation(callback)`: transient per-time-hook lookup table keyed to the actual current `npcPopulation`, invalidated when `setPopulation` is called. No index or Map is serialized into SugarCube saves. A restored `State.variables` tree is detected by reference change.
- `NPC.personById` and `NPCState.personById` share the same lookup inside that synchronous scope; otherwise use ordinary population search.
- Daily `NPCEconomy` target calculations reuse one action-local snapshot per resident, with cleanup even when a hook throws.
- `WorldTimeHooks` wraps the synchronous daily pulse with that ephemeral lookup scope. No change to RNG decisions, narrative facts or the list algorithm.

## Corrections and integrity

- Corrected the outdated 130-resident assertion to the canonical 180 residents; retains the original cost/coverage conditions.
- Completed a too-short Hungarian Burner family-history line without changing its fact content.
- Expeditions: after an irreversible Burner abduction, remove that resident's future crew/leader commitments; do **not** erase past crew manifests or reports. Scheduled crews also prune dead, missing or duplicated members when resynchronized.
- Long-running player and narrative QA tools now distinguish active/scheduled crew requirements from historical manifests, which correctly contain residents who may have died *after* the expedition.
- Six v002-specific regression tests cover transient lookup, serialization safety, restoration, economy caching, future crew removal and historical crew retention.
- New `src/tests/demography-long-audit-002.mjs` supports day-by-day demography audits with resumable serialized checkpoints and vacancy monitoring.

## Deliberately unchanged

- Real, persistent core population: 180 at start (30 children, 20 adolescents, 130 adults); no invisible population or temporary tribute victims.
- Immigration and age-band targets at 80%–120% of each baseline, families' identities and memories, and local occupational staffing.
- Weekly Burner demands have variable composition; long-term direction ~3 children, 2 teenagers and 2 adults per week, constrained by real eligibility, political protection and minimum age-band populations.
- Nominees are selected only when the List is publicly announced. No secret preselection of future victims.
- Abducted residents never re-enter the world. Families retain grief and economic aftermath. No sexual content with minors; Matej/Maja/Jure ambiguity remains unresolved.
- Existing `EventLedger`, `ConversationProviders`, NPC biography systems, 4-language interface and SugarCube v3 save conventions.

See `src/docs/history/qa-audits/QA-v0.2.002.md` for precise evidence and limits. This changelog describes only actually changed work; no new family plots or Council session system are claimed.
