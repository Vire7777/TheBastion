# SOUPIR: The Bastion - career learning benchmark V6 (11 Nov 2026)

The fixed historical V1-V5 contracts and datasets remain unchanged. V6 separates
professional background from social personality and tests only Habitué and
Explorateur fidèle. 26 careers x 2 personalities x 5 worlds = 260 synthetic
career/social cells per development policy. J10/J30/J60/J100 checkpoints.

Two distinct development policies use exactly the same career starting build:

- `work-only`: legal employment, actual shifts, natural work experience,
  real promotion offers and their normal acceptance. No extracurricular study.
- `work-and-study`: the above plus up to two study days per week, prioritising
  missing skill requirements for the next grade, then current-grade career
  skills. Books must be available in the Council library, affordable, bought,
  and read using the genuine Learning APIs. Physical skills use legitimate
  training at the barracks; time, fees, health and fatigue limitations apply.
  No grades, skills, experience or supervisor approval are assigned directly.

At each checkpoint the test records balances, shifts, success/failure, rank,
accepted promotions, book/training expenditure, skill values and XP, and
unmet prerequisites where the district exposes them. Five-world comparisons
are needed before concluding a career is blocked. `careerRequirementsV6`
covers standardized promotions at the market, workshops, mycelium works,
insect works, warehouses, communal restaurant and infirmary; other careers
retain their true promotion logic but are not marked as having a known skills
threshold when the engine does not expose it.

IMPORTANT: this is a *synthetic social/career* benchmark. Time is compressed,
travel is abstracted and a complete life budget (food, water, rent, sleep,
medical debt) is not simulated. Never interpret a large positive token
balance in V6 as proof that a profession supports life. Use
`tests/career-balance-audit.mjs` independently to check real work fatigue,
meals, lodging, survival and study. Career-balance auditing currently covers
11 professional builds, not all 26; expansion remains needed.

The artistic fallback at the permanent Lower District public workbench is an
actual game feature in v0.2.115. It is reachable day or night, whether housed
or evicted. The public bench only uses carried components. The private home
workbench still uses the player's home storage. Tools, time, ingredients,
fees, buyer wallets, and sales rules are unchanged. The public bench alone
does not prove an artist has an economically sustainable career.

## Verify and run

```sh
node tests/benchmark-standard-v6/verify-contract.mjs
node tests/benchmark-standard-v6/matrix-v6.mjs --world A --career forgeron --personality habitue --days 100 --development work-only --out /tmp/forge-work.json
node tests/benchmark-standard-v6/matrix-v6.mjs --world A --career forgeron --personality habitue --days 100 --development work-and-study --out /tmp/forge-study.json
sh tests/benchmark-standard-v6/run-matrix-v6.sh /tmp/v6-work-and-study 100 work-and-study
node tests/career-balance-audit.mjs --days 100 --difficulty medium --profile forge-blacksmith --development smart
```

Do NOT compare progression across policies using unpaired seeds or different
professional starting builds. Do not conflate studio eviction with a crafting
closure. An artist's personal workbench is lost when housing is lost; the new
public bench prevents a total profession lockout, not the housing eviction.
