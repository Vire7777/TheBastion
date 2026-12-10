# Underworld gaming — v0.2.075 design contract

The Copper Ledger is **one existing Upper District gambling venue**, owned by the **one existing persistent mafia boss** and overseen by the real deputy. There are no second bosses, duplicate patrons, generated phantom cash, simulated fake guards, new venue or unearned Mafia membership.

## Character presence

The boss remains a rare visitor, with evening visits scheduled by day/time and reflected in the true NPC location state. His home is unchanged except during those hours. Other visitors and guards are real adult residents, chosen deterministically and assigned a physical casino visit or work shift by the existing NPC-location update. Serious sickness and injury interrupt a shift. No character appears because the user opens the screen.

## Ownership, permissions and choice

Only an actually eligible player at the right-hand Mafia grade has management controls and can access the real treasury or criminal heat/Council pressure. The player may buy physical tables (at increasing prices from the Mafia treasury), open/close their capacity, expand the lounge, strengthen oversight, hire/fire workers and set the risk policy, each protected against repeat same-day actions. The new roulette is only available when purchased, open and sufficiently funded. The original cards and bone games become unavailable if physically closed; their original stake mechanics are retained while open.

## Economics and risks

Daily wagers originate from the saved wallets of named adult NPCs and flow into the mafia treasury, with winnings paid back from that same treasury. The new public roulette transfers real tokens from player to treasury and pays out from it only when solvent. Guards have real identities, shifts, joining bonuses and salaries transferred to their wallets. A ledger settles at most once per day and stores at most 14 days of nightly records; it is not an extra history copied on every frame.

High gambling capacity, an aggressive policy and net profit can raise real social and political pressure: Upper District suspicion, Council suspicion and named councilor-to-boss relations, inspections and fines, then boss frustration with the current player right hand. Reduced activity, cautious management, guards and oversight offer tradeoffs. Financial records remain private to mafia leadership.

## Boundaries

The previously existing card/bone personal gambling returns follow their old v074 game-balance path; the newly introduced *operator ledger* settles named NPCs and roulette, not a retroactive reconciliation of every historic personal bet. The organization is not an unlimited money fountain. No full new Council electoral game or police-raid combat system is introduced here. No playable coerced sexual services, sexual minors, or invented character identities. Existing saves migrate through default new optional state without a save-format version break. The pinned STANDARD V1 benchmark stays byte-identical.

## Validation

Use `node build/validate-javascript.mjs`, `TEST_FILTER='v075 gaming management' node tests/run-tests.mjs`, `TEST_FILTER='casino E1|v074 underworld venues' node tests/run-tests.mjs`, `TEST_FILTER='v073 underworld society' node tests/run-tests.mjs`, and `TEST_FILTER='v071 underworld ethos|v072 underworld recruitment' node tests/run-tests.mjs`. The focused Chromium script is `node tests/browser-smoke-isolated.mjs --html /path/to/index.html --expect-version 0.2.075 --focus management --timeout 24000`. This browser harness uses isolated mocked storage and does **not** certify native F5 or Android.
