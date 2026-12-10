# Approved editorial corpus - milestone 44

`dialogue-corpus.json` is the reference snapshot for the complete daily and social responses and 234 keyed templates per language. `coverage.json` inventories runtime translation dictionary keys and identifies how much was changed; it is not an assertion that all historical prose was rewritten. The dictionary and the separate dialogue banks must not be combined into a misleading percentage.

The game reads its normal JavaScript language modules, not this JSON at runtime. `tests/suites/human-voices-044.test.mjs` compares the snapshot to the actual loaded content, checks interpolation tokens and exercises context-sensitive selection. Synchronize the snapshot deliberately when changing an approved response.

The historical documents, books and existing canonical ambiguities are not part of this rewrite. See the editorial guide and coverage report in `src/build/` for boundaries and the next families to review.
