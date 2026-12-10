# SOUPIR: The Bastion — v0.2.134

Base: v0.2.133. 12 November 2026. Complete source build, not a patch.

## Corrections

- **Artists' studio (ART-S)**: meeting an artist actively working at the collective studio reveals their public artistic profession. Exchange-of-ideas and joint-work actions can then be offered under the existing relationship and presence conditions, without requiring the artist to disclose their profession first.
- **Exile pursuit (R-E11)**: pursuit of the boss is situated in the Upper District gaming house only when the actual boss NPC is physically present there; the Lower District no longer offers an impossible search/attack. Exiles without normal Upper District access may attempt a skill-based temporary infiltration at the Upper District gate, once a day. Successful tracking and an attack require actual co-presence; temporary access is not a return to gang membership.
- **Consignment art sales (ART-L)**: after the usual single-client purchase attempt, the art dealer can arrange joint financing from solvent adult patrons of the Upper District. Every patron contributes tokens from their existing NPC wallet, keeping a reserve; the dealer receives their real commission and the artist receives the net proceeds. No money is minted. Direct buyouts and ordinary market-stall sales keep their original solvency rules.
- **Council founding and succession (K1r)**: reject known criminal-crew members using persisted crew IDs, including `fence`; apply independence checks to replacement candidates as well as initial seats, and require age >=25 for new appointments. Existing councillors remain in place for save compatibility. Adult escorts are excluded from the *initial founding* selection, but their occupation alone does not permanently prevent later civilian cooptation.
- **Council career**: make a credible civic candidacy competitive without requiring universally perfect relationships; election to the presidency now requires a documented coalition rather than merely excellent personal relations.
- **Casino (QA)**: guard collapsible-section DOM parent access to avoid the `parentElement` TypeError in detached layouts.
- **Beta journal/mobile**: clear confirmation is displayed inside the page instead of depending on native `confirm()`, and the age-gate explanation updates with the selected language. The Hungarian warning explicitly covers intimate choices.
- **Dialogue continuity (partial)**: correct a false suggestion of talking to someone already taken by the Burners, a gender agreement in French, and some source-date phrasing. The broader four-language editorial audit is not complete.

## Compatibility

- The entire v0.2.133 game, graphics, four repeatable salvage locations and map legend are preserved.
- Save-game states are not reset. Already appointed councillors are not removed retroactively. The new `collectorPayments` field is optional for previously sold artworks.
- The previously reported deleted-save-slot race after abrupt browser termination is *not addressed* in this release.

## Validation

See external QA report and test results. No claim of a complete green result for the large general test suite.
