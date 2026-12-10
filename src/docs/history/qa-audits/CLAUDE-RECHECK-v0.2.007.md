# Independent counteraudit brief — SOUPIR: The Bastion v0.2.007

Use the complete source archive (all files under `src/`) and the separate QA ZIP. Do not accept these notes as evidence without rerunning the code. Compare with the reported issues in Claude's 29 October audit of v0.2.006.

## Highest-priority checks

1. **R1, kinship:** Re-run a freshly generated 180-day world. At weeks 1, 7, 13 and 25, audit direct reciprocal `parent`/`child` social links, not inferred shared `familyId`. Count cases where a nonparent says “my child”; count mourning parents per child. Confirm unrelated sibling/spouse networks do not merge into one household. See `tests/family-deep-audit-007.mjs` and challenge its assumptions.
2. **R2, mourning voices:** First line for parent, spouse, sibling and a child losing a parent, rendered in four languages. Verify grief magnitude, cooldown and the ability to speak after multiple losses.
3. **R3/R7, narrative truth:** Name placement, real actor vs recipient of withdrawal care and workplace sanction, Hungarian/Spanish/French grammar; episode/crossing exclusion on the same day; player name disclosure only after actual display.
4. **R6, discovery:** Run four 60-day worlds with ordinary conversation and compare v006. Measure named loss rumours actually heard, unsolicited grief, maternal toy recollections, Living Story witnesses who knew the missing cast member. Ensure no unearned omniscient revelations. New providers do not invent participants or rewrite earlier events.
5. **Convoys:** Test collecting nominees during a player-active convoy, making them unavailable in the district, returning named captives rescued before collection, and an honest message if rescue is attempted after collection. Preserve earlier expedition manifests.
6. **Platform:** Recheck normal browser smoke and (if supported) F5 HTTP with true localStorage and actual Android WebView. No inter-version backward-compatibility requirement during the private development phase.

## Known remaining limitations, not claimed fixed

- Original game save container still keeps eight slots together; IndexedDB rescue exists, but damage to one shared container could make every primary slot unreadable. This release does not refactor storage (legacy-format and backward-compatibility work explicitly deprioritized by author).
- Not every authored Living Story is guaranteed to produce a witness or recollection in 60 days: the story must really occur, be interrupted, involve a real surviving informed participant, and the player must talk to that person. Reachability improves; it is not forced.
- Original population size and weekly Burner averages retained. No hidden replacement residents or preselected lists.
