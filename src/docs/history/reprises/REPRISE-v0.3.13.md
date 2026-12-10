# SOUPIR: The Bastion — v0.3.13 candidate

Base: complete source v0.3.12. 18 November 2026.

## Stability, QA

- The v052 runtime contract now compares version numbers lexicographically by numeric components, instead of assuming a `0.2.x` patch number. `0.3.x` keeps its historical v052 protections.
- Added targeted regression cases for overdue housing payments, finite buyback wallets, unlimited-but-depleting salvage, excluded councillor racket casting, overdue Living Story follow-ups, workshop exclusion/evidence and case expiration.
- The main architecture QA gate passes; the full regression suite and physical Android execution have not been certified in this candidate.

## Player housing

- Automatic rent recovery now clears an old overdue instalment **before** charging the new period, when the player has sufficient tokens.
- Daily rent billing records successful payment, missed rent and near-eviction warnings, shown in housing UI; four-language copies supplied.
- Previously missed rent can no longer silently force eviction after a later successful auto-payment of the debt.

## Collective artist workshop investigations

- An exclusion caused by an unresolved studio investigation no longer makes it impossible to collect evidence; regular crafting remains excluded during a ban.
- An interrogation before material evidence does not permanently consume the culprit's chance to answer again.
- A long-unresolved accusation expires, returns escrow to the actual common reserve and frees the other investigation.
- Compensation takes three real materials from the player's bag, and returns only the three real recovered items: no extra stock is created. Corresponding French/English/Spanish/Hungarian narrative has been adjusted.
- The interrogation duration now matches its displayed 30 minutes.

## Money and salvage

- The Lower District fence now buys from a real NPC cash wallet, within a five-purchase daily demand limit.
- The objects stall also pays from a real merchant cash wallet (up to six daily buys). It can now buy a wider range of ordinary inventory objects, not merely items already sold by that stall. Artworks still use their own career sales flow.
- Scavenging **retains unlimited searches** (no six-search cap). Yield drops progressively after repeated searches at the same location during a day and resets the next day. Extreme hunger or fatigue blocks further exertion with an explained reason.

## Narrative and political population

- Restored speaker-gender agreement in affected French founder testimonies and selected FR/ES Living Stories; added individual chapters for the second founder healer, in all four game languages.
- A player who speaks to a genuine Living Story participant about an overdue continuation can request follow-up even when the full scene cannot take place at that instant. The request persists and is prioritized at the next actual eligibility window, without teleporting NPCs or bypassing required stages.
- A sitting Councillor is no longer selected as one of the housing racket collectors, including when a collector becomes councillor after first selection.
- Fixed a visible raw `{name}` in the barracks body scene; replaced `Hooker` with the canonical `Crocheuse` in Council English copy; French housing narration uses consistent polite address.

## Out of scope and future audit follow-up

- This update does **not** certify all ~2,870 Node regressions, all long-form browser journeys, Android/WebView or a long-run economic simulation.
- Claude's recommendations around the Council presidency/coalitions, publishing Council events, broad narrative concision, global four-language singular/plural grammar, all unattributed disabled buttons, remaining canon labels and old biography flaws require separate calibrated decisions or verification. No automatic wholesale rewrite was made.
- This is a candidate until independent player testing; prior v0.3.12 is retained unchanged.
