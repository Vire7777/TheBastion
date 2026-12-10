# SOUPIR: The Bastion v0.2.053 — NPC social-link memory (2026-11-03)

**Baseline:** complete v0.2.052 source. **Scope:** reduce redundant persistent storage in residents' directed social links without deleting events, player memories, family links, identities, roles, or nonneutral relationship scores. No new narrative, economy or world-generation content.

## Technical change

Before v053, nearly every `npcPopulation[*].socialLinks[*]` stored the optional values `attraction:0`, `love:0`, `jealousy:0`, `resentment:0`, `fear:0`, and `secret:false` even when those values conveyed nothing beyond their established neutral default. v053 omits just those six neutral fields. All nonzero values — including negative resentment or jealousy when present — and `secret:true` remain. `targetId`, `roles`, `affinity`, `trust` and `respect` remain in the original plain-object format.

`setup.NPC.addRole` accepts optional fields even if absent in a compact link, and restores nonzero dimensions exactly when a relationship evolves. Returning a score to 0 (or a secret to false) removes the redundant storage again; it does not remove the relationship or undo related consequences.

`setup.NPCState.compactNeutralSocialLinks053` performs a one-time migration for pre-v053 populations on their next `setup.NPC.ensurePopulation()` call. Its migration marker `npcLinksSparse053` is stored in game state to prevent repeated walks; there is no transient cache or SugarCube monkeypatch. Existing archive records, memories, conversation outcomes, secrets, family rules and Burner consequences are untouched.

## Comparison

Two actual survival fixtures created under v052, J30 and J90, loaded under *both* v052 and v053, retain exactly the same semantic root state when the six neutral optional fields are expanded for comparison. A four-step sequence of actual 15-minute time advances on each fixture also produces identical RNG state, EventLedger and complete canonical state. Two independent fresh-world NPC population generations produce equivalent complete canonical state under fixed seeds.

| Reference | v052 state bytes | v053 state bytes | Total reduction | NPC reduction |
|---|---:|---:|---:|---:|
| J30 | See `qa/compare-npc-053.json` | See `qa/compare-npc-053.json` | 8.70% | 11.87% |
| J90 | See `qa/compare-npc-053.json` | See `qa/compare-npc-053.json` | 5.57% | 10.16% |

This is an optimization of resident representation; it is not a deletion of human history or a guarantee of proportional transition latency savings. The real Chromium clone/travel measurements and regression outcomes are in the separate delivery report. HTTP persistence and Android remain separately uncertified.

## Changed source files

- `src/javascript/10-core/00-state-access.js` — one-time neutral compaction, persistent migration marker
- `src/javascript/50-npc/08-npc-generation-core.js` — create and update sparse neutral social links
- `src/javascript/50-npc/10-npc-population-system.js` — migrate existing populations at the normal population entry point
- `src/tests/suites/npc-social-link-compaction-053.test.mjs` — ten targeted safety tests
- `src/tests/compare-npc-memory-053.mjs` — version-to-version proof on fresh worlds and real J30/J90 fixtures
- `src/tests/bench-social-links-053.mjs` — reproducible isolated Chromium clone/travel bench
- `src/tests/run-tests.mjs`, `src/tests/suites/quality-assurance-052.test.mjs` and `src/build/qa-gate-v052.mjs` — preserve the v052 controls under subsequent release versions
- `src/version.json` — v0.2.053

All content, books, images, licenses and audio sources remain intact. No prior source is deleted.
