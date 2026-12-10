# SOUPIR: The Bastion — v0.2.027

## Architectural objective

Continue convergence of all 180 tracked inhabitants into one SocialFabric021 social system. Different ages keep age-appropriate narrative policies, not separate social databases or mediation pipelines. No third engine, invisible NPCs, automatic names or new sexual content involving minors.

## Changes since v0.2.026

- **One saved social state (schema v7)**: mediation cases live in `socialFabric021.interventions.cases` alongside the adult/youth policy streams, not in another `socialInterventions021` section. During development the obsolete root is removed without back-compatibility migration; existing v0.2.026 saves containing this root are not guaranteed compatible.
- **One mediation story lookup**: `SocialFabric021.story` obtains the appropriate policy via the already-registered source and verifies original EventLedger provenance, cast and age. `SocialFabric021.possible` now searches the EventLedger for firsthand accounts from a resident, independent of their age.
- **One intervention settlement dispatcher**: `SocialFabric021.observeDisplayed` delegates actual age-specific consequences to a registered `applyMediation` policy instead of switching on `story.adult` and calling separate actor systems directly.
- **One rendered-text identity rule**: `SocialFabric021.wasRenderedTo` is used by adult testimonies, youth testimonies/interventions and shared mediation. No decision is committed during a preview or when another resident's line is rendered.
- **Same sources and chronology**: `NPCAutonomy` (adults) and `YouthLives209` (young residents) still author their age-specific events, relations and dialog. `EventLedger` remains the sole record of facts, knowledge and outcomes. The historical world-hook priorities 23 and 18 are preserved.
- **16 additional regression tests** for root state, discarded legacy section, player-firsthand gates, adult/youth mediation, event provenance, age policy, displayed lines, resolution once, temporary absence, save serialization and architecture boundaries.

## Expected compatibility and validation

- Version increment `0.2.026` -> `0.2.027`; full `src` distribution.
- Save compatibility with old in-development `socialInterventions021` is *not guaranteed*; there is no requirement to migrate developer saves.
- Native browser reload with persistent Web Storage and Android APK require separate validation.
