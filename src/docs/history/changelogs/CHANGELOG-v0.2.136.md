# SOUPIR: The Bastion v0.2.136 - Multilingual text consolidation (2026-11-12)

Base: full v0.2.135 sources. No changes to economics, story incidence, combat, careers, saving, navigation, or map.

## Four-language audit: English, French, Spanish, Hungarian
- Compared all 12,739 unique translation keys across all four runtime dictionaries (50,956 localized entries).
- Validated key coverage, nonempty strings, dynamic translation families, and interpolated placeholder parity (except the intentional French {article} grammatical field).
- Corrected Spanish currency terminology left in English, awkward political referents, and selected player-facing technical wording.
- Rewrote spoken NPC date-counter templates in all four languages to use natural remembered-time expressions rather than day numbers; journal and chronology counters remain unchanged.
- Proofread the affected narrative lines, especially capitalization, French gender inflection markers, and Hungarian word order.
- Resolved legacy numeric optional-plural suffixes after interpolation in the common translation renderer; preserves singular fractions and Hungarian number-noun convention.
- Added an independent comprehensive runtime localization QA script, including live numeric rendering tests.

## Scope and limitations
- Structural inspection covered all 50,956 entries. Textual corrections concentrate on specifically identified errors rather than asserting a native-speaker line-by-line proofread of every entry.
- The existing save format is unchanged; no migration is required. The source game still supports exactly four languages.
- Full test coverage and physical Android proofreading remain separate release gates.
