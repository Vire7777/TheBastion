# SOUPIR: The Bastion — v0.2.141 (13 novembre 2026)

Base: v0.2.140, complete `src/` archive retained. New narrative content and small access to existing UI; no profession, economy, population, or save-schema reset.

## Atelier: two one-off contextual investigations

- **La réserve s'est vidée**: once a shared communal reserve has enough supplies, three actual common parts are removed, reserved outside available stock and returned on resolution. The newcomer is suspected; inspecting the drawer, asking real resident artists and reconciling testimony can exonerate them. An alternative compensation consumes three physical backpack components; those original three pieces are returned afterward. The incident maintains a durable task and a three-day warning/five-day decision window. Seven-day workshop exclusion is possible after the warning; later exoneration lifts the incident ban.
- **Les œuvres disparues**: two collective atelier works (not the player's owned artworks) are missing. Inspection and actual studio colleagues provide clues; the trail leads to the **existing** confused Marek whose recurring story asks where the station is. The player can retrieve the works gently or seize them, with different district reputation consequences. If Marek has truly left or died before discovery, the original artworks can be recovered from his abandoned parcel without resurrecting or teleporting him. A durable task and the same warning/possible exclusion system apply.
- The cases are one-time contextual studio pop-ups and are non-overlapping; event identity and first occurrence tracked. The question/action panels and persistent tasks are reachable from the studio and the Lower District. Existing dialogue providers allow interviewing the real artists.
- Full French, English, Spanish and Hungarian strings (openings, choices, stages, clues, endings, social consequences).
- Missing objects reserve three positions in the 48-piece workshop cupboard, so the reserve cannot overflow when the missing items are recovered. Compensation requires enough physical free space for both the replacements and recovered originals.
- Existing communal fairness (+20 points for 100 net gifts, warning -15, exclusion -30) unchanged. Permanent player creations and all other subsystems remain untouched.

## Verification

- JavaScript source validation and event-route audit passed; 563 modules.
- 37/37 cross-system targeted checks and 30/30 initial general tests; 11/11 new studio incident tests.
- Real Chromium interactions pass: new incident pop-up + task + evidence, real Marek find/recovery, and existing art-studio/restaurant/exclusion UI regression.
- Full ~2821 test suite and Android/WebView have **not** been run.
- **Tooling limitation**: a Tweego 2.1.1 executable was unavailable in the current runtime. The playable HTML was built by injecting the new validated deterministic 563-module JavaScript bundle into the previously Tweego-compiled v0.2.140 HTML; SugarCube engine, passages, CSS, and assets are retained byte-identically. This is an integration build, **not** a fresh Tweego compilation. Its browser execution was validated.
