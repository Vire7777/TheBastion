# SOUPIR: The Bastion - v0.2.045

Based on v0.2.044. Specialised voices, investigations and narrative consequences.

## Editorial revision

- 462 existing text keys individually rewritten in French, English, Spanish and Hungarian; six new complete witness refusals per language. Total: 1,872 localised entries, not 1,872 distinct scenes.
- Investigations, witness accounts and case aftermaths: 170 revised keys. Of 144 advanced witness-answer keys, 131 are rewritten and 13 deliberately retained for their existing distinctive, evidence-dependent wording.
- Careers, services and training: 86 keys, including the sergeant's ten explanations. Work outcomes remain mechanically unchanged.
- Long quests: 72 keys across debts, belongings, housing, work, trust and their consequences.
- Rare encounters, beliefs, expedition reports and collective scenes: 90 keys.
- Memories, biographies and notebook wording: 44 keys. Recorded facts and relative-date conversion are preserved.

## Character-sensitive selection

Failed advanced interviews now select a complete refusal through the existing NPC voice selector. Personality, mood and relationships affect wording without changing the result, clues, elapsed time or world RNG. Both the station interface and field conversations use the same helper. Four cult recruitment response families also use the existing personality weights. Successful testimony still uses the original evidence- and memory-aware answer resolver; it is not replaced with a generic character speech.

## Coherence and build safety

The ongoing Hum interruption no longer claims the sound has already returned. Generic memories and scenes do not claim the Hum is currently audible. Partial outcomes, suspicion and personal interpretation remain distinct from proven facts. Biographical reflection insertion now accepts the actual closing quote rather than assuming one typographic convention per language.

Ten revised living-story keys are also changed in their canonical narrative author files, not only generated JavaScript. The compiler can no longer silently restore their old wording. The shipped corpus and tests check actual runtime values and source provenance.

## Verification

Nineteen additional automated tests cover text contracts, all four locales, character-sensitive selection, RNG stability, truthful knowledge, date wording, grief and quotation handling. A new Chromium script clicks success and refusal interviews in all four languages, checks thirty-minute costs and actual evidence, and captures desktop/mobile layouts. The complete regression and final compiled-build results are documented in the delivery report and QA archive.

No claim of native-speaker sign-off, native HTTP/F5 persistence, Android testing or physical-speaker audio certification. Author books and existing media remain unchanged.
