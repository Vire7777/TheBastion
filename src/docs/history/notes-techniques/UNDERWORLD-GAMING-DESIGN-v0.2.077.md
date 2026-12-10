# Living Upper District gambling house (v0.2.077)

The gaming house is a compact political and social business inside SOUPIR, not a separate casino simulator.

## State and operation

- `setup.UnderworldGaming077.state()` stores employees, nightly wear, orientation, special events, debt claims, pending incidents, closure periods, accounting anomalies and boss review status.
- `UnderworldGaming075.settleDay` is extended once per new day, including days when the house is forcibly closed. State is bounded (recent history 14, debt claims 24) and remains inside the normal SugarCube save data.
- Real adult NPCs are used for staff, gamblers, clients, investigators and witnesses. Income and expenses draw from real wallets and the persistent criminal treasury.
- The original venue, tables, roulette, staff, mafia boss, guard and Council figures are reused.

## Meaningful operating tensions

| Choice | Advantage | Risk or cost |
|---|---|---|
| Hire dealers | Less trouble, better experience | Wages and upfront signing bonus |
| Hire accountants | Detects missing money | Salary, increases risk that player fraud is detected |
| Hire hosts | Attracts clientele, unlocks private nights | Salaries and prestige scrutiny |
| Popular policy | Wider clientele | More attention and difficult incidents |
| Exclusive policy | Higher-status clientele | Council tensions and political scandals |
| Discreet policy | Lower ordinary heat | Fewer opportunities than an aggressively promoted club |
| Tournament | Spike of visitors | Upfront outlay, surveillance |
| Private event | VIP opportunity | Requires lounge and host, Council scrutiny |
| Community event | Can reduce heat | Outlay and lower immediate return |
| Customer credit | Keeps a real ruined player afloat | Bad debt, family consequences, collection decisions |
| Falsify accounts | Can hide real stolen tokens | Skill failure, audit, loss of boss trust |
| Neglect maintenance | Saves short-term expense | Wear, poorer attendance and trouble |
| Ignore Council scrutiny | Keep profitable policy | Fines, raids, physical shutdown, boss anger |

## Ethical/social integration

- Real customer poverty and debts may influence household hardship; no fictional patrons are generated to increase the casino's revenue.
- A fight can hurt a real PNJ and spill into family/social stories. Guards are real residents; their actions are not automatically known by every NPC.
- The house can be closed while the player is elsewhere. Employees still require payment; an inspection is a world event, not an optional quest window.
- The mafia boss has independent political priorities. The right-hand can be successful financially but fail by bringing too much Council attention.

## Known technical limits

- This is not a full ledger reconciliation for historical player cards/dice wagers inherited from older versions. New loans, employee wages, special nights, NPC attendance and skimming are transaction-based; historical individual table games keep previous bookkeeping.
- Chromium smoke uses the isolated SugarCube page with mocked WebStorage, not a certified native-origin save/reload or Android package.
- The full Tweego toolchain is unavailable; public HTML uses the SHA-verified existing SugarCube shell and new JS.
