# Standard district architecture

Every playable district follows the same JavaScript module contract. The ten standard modules remain mandatory; a district may also declare explicit extension modules in `javascript-manifest.json` when a single standard file becomes too large to maintain safely.

1. `10-<district>-data.js` — immutable definitions, constants, catalogues and static tables.
2. `20-<district>-state.js` — save state, lifecycle, generic helpers and location queries.
3. `30-<district>-economy.js` — prices, purchases, sales, services, casual paid work and material flows.
4. `40-<district>-career.js` — employment, shifts, colleagues, standing and promotions.
5. `50-<district>-events.js` — incidents, social scenes, investigations, rumours and contextual activities.
6. `60-<district>-interface.js` — rendering, modals, buttons and SugarCube macros.
7. Text modules — localized narrative and interface copy, kept separate by language.

A category with no current gameplay still has an explicit module. This keeps the contract stable and makes future additions predictable. Optional extension modules are exceptional, must be listed under the district's `extensions` entry in the manifest, and must load after the six standard mechanical modules. They are intended for coherent sub-views or sub-services, not as a way to bypass the category contract. The JavaScript manifest is the authoritative load order.

## Shared services and district boundaries

District modules may call world/core services, but they must not use another
district as a generic utility namespace. Reusable behaviour belongs in a
shared service. Current shared contracts include:

- `setup.DistrictUI` for common district DOM primitives;
- `setup.ConversationProviders` for optional conversation extensions registered by the feature that owns them;
- `setup.Careers` for career state, professional assessment bands, worker
  selection, shared supervisor resolution (`selectSupervisor` /
  `createWorkforceHelpers`) and workplace-conversation plumbing;
- `setup.SocialActions.changeRelation` for persistent relation changes;
- `setup.NPC` public-information helpers for persistent discoveries about
  residents;
- `setup.Utils.ensureDefaults` / `setup.Utils.deepClone` for JSON-safe default
  state initialization.

Direct district-to-district dependencies are reserved for actual gameplay
relationships between locations (for example an Upper District permit issued
by the Council House), not for convenience helpers.
