# SOUPIR: The Bastion — v0.2.008

Corrective release based on the complete v0.2.007 source archive. No new gameplay quota, hidden List, or off-screen resident pool has been introduced. **Save compatibility across development versions is not a requirement.** The active v0.2.005/006 save codec has not been changed.

## C2 — Convoy uses its original published List

- A real `burnerTribute` convoy now owns a frozen `tributeCargo` at departure, with the original `dueDay`.
- During an active voyage, `tributeCargoForEntry` never re-reads a newer weekly List, even after the original collection has completed.
- An intervention after collection returns an explicit `convoyTooLate` warning instead of altering next week's nominees.
- JSON reload tests carry an active manifest through a second week's announcement.

## C1 — Passengers cannot remain in the Bastion

- The departure-board preview is read-only; it does not cache a premature cargo against an expedition entry.
- The actual departure marks captives as `expeditionAwayId`/`burnerConvoyDueDay` and removes their ordinary schedule/venue.
- Reading an already cached active manifest reasserts the absence when the original collection remains open.
- NPC social autonomy sees transported people as unavailable.

## C3 — Petitions and rescued captives

- A successful petition during transit releases the exempted resident from the expedition-away state, amends only the matching voyage's manifest, and marks the replacement away.
- Residents liberated from a given List cannot immediately be nominated again as replacements on that same List.
- Rescues after the relevant collection date are rejected. Identity, social links and recorded historical departures are retained.

## F1 — Plausible immigrant households and guardianship

- Parent ages are generated after the ages of the children are known. Parents are at least 18 years older than their oldest child; the upper age gap is capped relative to the youngest child.
- Adults on `guardian` immigration recipes get mutual `guardian`/`ward` links rather than invented biological/adoptive `parent`/`child` links.
- Guardians and wards can grieve a loss without speaking as biological parents. Both roles have dedicated first and repeat bereavement lines in FR, EN, ES, HU.
- Household, relatives and orphan groups stay in the same persistent population, unchanged demographic targets.

## T1–T5 — Dialogue and localization

- The question about a known story's continuation is offered independently of whether a hidden sequel exists; weekly deterministic frequency and a 7-day asked cooldown prevent the repetitive 48/49 negative-answer pattern.
- Four neutral non-spoiler replies in each language replace the single repetitive response.
- The mother of the lost-toy story now has an eight-day direct-dialogue cooldown and three neutral alternatives. The child's actual abduction bypasses the old toy-talk cooldown and can still be disclosed firsthand.
- When grief spontaneously intrudes in ordinary dialogue it replaces, rather than awkwardly appends to, an evasive line.
- Named Burner-loss rumours have three grounded, localized variants with natural casing after the rumour prefix; hearing the rumour still requires actually rendering it.
- Family roles use the abductee's sex for Spanish sibling/parent references; French wording no longer implies a known death. An incorrect Hungarian loan idiom and a gendered French dispute clause are corrected.

## Validation

- `src/tests/suites/audit-008.test.mjs` adds direct regression checks, including two overlapping weekly Lists, state JSON roundtrip, board preview, petitions, immigrant recipes, trauma voices, and narrative integrity.
- `src/tests/family-deep-audit-008.mjs` extends the 180-day kinship auditor to guardians and wards.
- Run Node, Tweego, browser, and fresh-world audits before publishing. Consult `QA-v0.2.008.md` for results and limitations; all tool results must be reported accurately.
