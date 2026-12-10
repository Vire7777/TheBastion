# Upper District gaming house - compact management loop (v0.2.076)

Inspired at a systems level by casino-management and crime-economy games, without copying their content, interfaces or text. This is a small subsystem embedded in the Bastion simulation, not a standalone tycoon game.

## Gameplay loop

1. Become the actual mafia right-hand, and visit the already existing Upper District gaming house.
2. Review available funds, table capacity, security, political heat, material stock and pending orders.
3. Choose investments with meaningful tradeoffs: finish, lighting, backrooms, service and audit, plus existing roulette/cards/bones/lounges/oversight.
4. Obtain construction goods from the existing Housing materials economy: travel and buy cheaply with limited capacity, or hire a real gang courier, paying commission and accepting delay/interception risk.
5. Return to the club and deliver the material, or receive delegated shipments after two days.
6. Spend actual materials and actual mafia cash to build; improvements increase opportunities but also payroll, upkeep, visibility and/or inspection risk.
7. On each simulated day, a real named population interacts with the club. Outcomes affect mafia money, risk, social trust, NPC wallets and Council tension.

## Each investment has a reason

- Furnishings (`finish`): increased prestige and capacity to attract better-paying clients, increases visible success.
- Lighting (`lighting`): improved public appeal and attendance, adds upkeep.
- Backrooms (`backroom`): reduced routine scrutiny; however, exposure under high heat causes a fine and serious Council strain.
- Service (`service`): more returning and higher-value guests; extra running costs.
- Accounts (`audit`): less cheating and better control, but still not absolute protection from fraud.
- Security/guards (existing v075): fewer incidents, real worker salaries, overly strict security can discourage guests.
- Open gaming tables and lounge expansions (existing v075): greater earning potential but materials, cash and rising attention required.

## Real economy and world coherence

- Materials are existing `setup.Housing.MATERIALS` stock with real market and workshop availability, not self-contained counters created at construction.
- Mafia treasury funds every purchase, commission, investment, wage and maintenance charge. Where an actual merchant/worker exists, their NPC wallet receives the funds.
- Direct purchases require presence at source, opening hours and transport to the gaming house. Cargo capacity is limited to eight units.
- Delegated purchases are placed by a genuine gang member, require existing stock, additional fees and two days. Pending orders are bounded.
- Patrons are existing adult residents in the upper district and never invented for the calculation. Empty tables must not produce patrons.
- Casino management remains part of the underworld career, accessible to the actual right-hand, and closed to ordinary civilians.
- The player can still operate other systems while the club runs, which has meaningful financial and political consequences.

## Boundaries and audit

- No full new gambling-engine rewrite or new crime faction. Existing cards/dice mechanics retain their previous individual bet bookkeeping; the new mafia accounting reconciles its own patrons and roulette.
- The previous version's purchases stay completed after loading a save. Only NEW purchases consume materials.
- Persistent state `underworldGaming076` uses bounded orders and event arrays. Existing saved-state serialization handles it.
- Four locales supported. Programmatic UI and modal building uses current DistrictUI/Navigation APIs.
- Smoke tests are actual SugarCube 2.30 HTML in headless Chromium with mock storage and cannot substitute for a real-origin F5 / Android verification.
