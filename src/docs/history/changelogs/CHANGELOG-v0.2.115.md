# v0.2.115 - artist workbench after eviction; career learning benchmark V6

2026-11-11. Built from complete v0.2.114 source tree.

## Gameplay

- Root cause of the J43 artist workbench loss in the experimental economic audit:
  the player was evicted after weekly rent arrears (J29 7 tokens, J36 14,
  J43 21). `Art107.atHome` required an active assigned home, so the previously
  sole workbench became unavailable. This is not an opening-hours issue.
- Introduce a communal 24-hour salvage workbench in the *Lower District*
  interface, available regardless of whether the player owns lodging.
  `Art107.atWorkshop` checks either active private-home workshop or Lower
  District public bench. This reuses the normal crafting system, tools,
  materials, fees, duration, quality, and sales mechanics.
- Materials in private home storage are usable only while at home. The public
  bench accepts only physically carried components, preventing remote storage
  access after eviction. The ability to craft does not cancel rent or eviction.
- Change status text for an unsold artist work from 'at home' to 'in your
  possession' in four languages; it may have been created on the public bench.

## Tests and benchmarks

- New pinned `benchmark-standard-v6` protocol; 26 career builds x 2 active
  personality profiles x 5 seeds. Old V1-V5 contracts are untouched.
- Two career development policies: work-only or real work plus up to two days
  a week of reading purchased Council books / paying for barracks training.
  The studies are selected with regard to a career's true next-rank skill
  requirements where those rules are exposed. No artificial XP or promotion.
- Save skill experience and levels, costs of books and training, missing
  skills and real promotions at J10, J30, J60, J100.
- Add 6 regression tests for public access, time, tools, carried inventory,
  private storage, private home workshop, translations and promotion rules.

## Limits

The social/career V6 runner still uses a synthetic clock; it is not a complete
life-survival or economic balance simulation. Full J100 x 260 cells for each
policy has not been executed for this release. A J10 matched-seed pilot for
forgeron showed real purchased books and reading. Financial balance needs
paired multi-world full-survival tests; do not prematurely adjust wages.
