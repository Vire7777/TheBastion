# SOUPIR: The Bastion - v0.2.076

Base: v0.2.075. Scope: deepen the existing Upper District underworld gaming-house management system without adding a second casino or an isolated economy.

## Real construction materials and procurement

- All new casino tables, lounge expansions and oversight improvements require the existing Housing construction materials as well as real gang funds; existing purchases survive migration.
- New upgrades: better tables/furnishings, lighting, concealed back rooms, customer service and stricter accounts. Each has two levels, material recipes, construction cost and gameplay consequences.
- Buy real construction materials in person at the existing Central Market or Workshops; stocks fall, the club treasury pays the actual shop price, and the player must carry purchased goods back to the existing upper-district gaming house before building.
- Alternatively hire a real gang member to fetch a limited quantity from an actual source. The order reserves merchant stock and costs an additional commission, then arrives after two days unless lost. No free or imaginary supply is generated.
- Inventory and in-transit orders are separate from personal home stores; supply history is bounded.

## Operational consequences

- Better furnishings, attractive lighting, customer service and an upgraded lounge attract additional named existing residents and more profitable stakes, not phantom NPCs.
- Staff, professional audits and oversight reduce cheating and disturbances; excessive security can also deter customers.
- Concealed rooms lower ordinary scrutiny, but their exposure under high surveillance can cause an actual fine and a deeper political crisis.
- Every improvement has real maintenance expenses debited from the criminal network's treasury, paid to an existing worker when possible.
- Physical table closure still prevents play. No tables open means no magically generated attendance.
- Increased visibility can heighten surveillance and Council pressure. Existing v075 roulette, incident and reputation systems remain connected.
- French, English, Spanish and Hungarian localization for the expanded club UI.

## Safety and compatibility

- All changes extend the existing club, mafia hierarchy, NPC economy, Housing material shop, and the existing State and EventLedger APIs.
- Saved game schema version, STANDARD V1 benchmark fixtures and the 143 playable media files unchanged.
- No new playable sexual coercion content and no new anonymous population created.

## Verification

- 454 JavaScript modules validated, public debugging disabled.
- Node tests: 53/53 v075-v076, 40/40 v073-v074, 26/26 v071, 22/22 v072; 141 selected passing out of 2,136 registered. Full suite not run.
- Chromium on final public HTML: supplies/market/transport/build focus and v075 management focus both PASS with exit status 0.
- General Chromium smoke printed BROWSER SMOKE PASSED; the external launcher did not capture a certified process exit code.
- Browser checks use an isolated injected HTML and mocked WebStorage, NOT native HTTP F5 or Android WebView.
- Tweego not installed: retained original SugarCube 2.30/story HTML verified byte for byte, replacing only the validated JavaScript bundle.
