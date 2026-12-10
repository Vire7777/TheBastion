# SOUPIR: The Bastion - v0.2.077

Base: v0.2.076. This release extends the EXISTING Upper District underworld gambling house, not a separate casino, with a living staff, believable incidents, accounting fraud and consequential guard raids.

## Daily life and management

- Hire or dismiss real adult NPC employees in three roles: dealer, accountant and host. Recruitment transfers an actual signing bonus from the mafia treasury to their wallet; real wages are paid per day including closure retainers. Employee attributes and relationships matter; staff work at the club on real shifts, without being created by UI rendering.
- Set the house policy to mixed, popular, exclusive or discreet. Each orientation changes attendance, political heat and/or clientele rather than simply changing a label.
- Host tournaments, private/VIP nights (requires a real host and existing lounge), and community nights; costs and social impact are real.
- Real gaming tables accrue wear. Repairs require planks, nails, money and a visit to the club, using the procurement from v0.2.076. Excessive wear can reduce clientele and increase trouble; better dealers and existing oversight improve operations.
- Offer real loans to an actual adult client who has suffered losses, follow up later for repayment, defer or forgive. The money leaves the mafia cash, the client's wallet changes, and unpaid debt persists and may affect their family. No artificial tokens are minted.

## Character-based incidents and consequences

- Persistent opportunities involving real, named adult patrons: gambling losses and insolvency, fights, suspected cheating, hostile VIPs, missing receipts and overheard rumours. The events are shaped by existing finances, NPC relationships, the Council's scrutiny and the club's security and policy.
- Resolving an incident can involve investigation, persuasion, refusal, credit, compensation, intervention in a fight or removing a customer; the choice alters NPC attitudes, actual funds and/or injuries.
- Incidents also progress when the player is absent; a fight can injure a customer and generate heat without a scripted, omniscient witness. Reports draw from existing social histories.
- A high heat and Council tension may produce a guard raid with actual NPCs, seized real money and temporary physical closure of the club. Closure disables roulette, cards and dice, stops patron revenue, and allows staff retention costs. It ends by date, not by an arbitrary click.
- The existing boss can summon his right-hand to answer for mismanagement or missing books, at the casino or his real Upper District residence during shutdown. Apologize, negotiate, repay or defy; unresolved pressure may cost the right-hand role.

## Accounting fraud

- While in charge, the player can divert 5, 10 or 20 actual tokens from the club's shared mafia treasury to their own wallet. This never creates currency.
- The player may attempt to alter the accounts using a proper skill check. A successful alteration reduces visible discrepancy without refunding the theft; failure makes suspicion worse.
- Existing accountants and upgraded oversight increase the chance of eventually discovering a deficit; a discovered fraud causes a credible boss investigation and further repercussions. Secret theft does not automatically become public knowledge.

## World and compatibility

- Four complete locale modules (FR, EN, ES, HU), small bounded persistent state `underworldGaming077`, reused EventLedger/NPC/economy and no new anonymous population.
- Existing mafia, gaming-house, commerce, supplies, achievements and story systems remain operational. No changes to saved-game schema, 143 playable media, or frozen STANDARD V1 benchmark fixtures.
- No playable coerced sexual services; no sexual involvement of minors.

## Validation and open limitations

- 460 JS modules, no syntax errors, undeclared dependencies or unapproved setup overrides.
- 28/28 new tests; 208/208 selected cross-release tests passed, grouped as 99 + 62 + 47. Registered total 2164; full suite NOT completed (long cross-version run timed out). A stale historical version assertion was updated to accept later compatible versions.
- Chromium public HTML: v077 living casino focus, v076 real supplies and v075 casino management all PASS, exit code 0, including real game UI interactions with hiring, theft, fights and closure.
- General Chromium smoke, F5 native-origin refresh, Android WebView and full Tweego compilation not certified. The exact v076 SugarCube 2.30/story HTML was preserved with the new validated JS bundle substituted.
