# SOUPIR: The Bastion — v0.3.24 official

Base: complete **v0.3.23 candidate** source (no rollback).

## Chronicle — Interwoven lives navigation

- Removed the redundant **People notebook** navigation button from the
  Chronicle's **Interwoven lives** tab.
- Show the observer-filtered known resident list immediately under the tabs,
  preceded by a responsive native search field. Every input event updates
  the visible name buttons; search matches are case- and accent-insensitive.
- Selecting a name replaces only the list section with the person's known
  facts; the Chronicle header and tabs remain visible throughout.
- Selecting Interwoven lives again reopens the unfiltered list and empty
  search field; a separate All people back button retains the previous query.
- Preserve the narrative opportunity cases and the living-story Chronicle
  records below the main people list, rather than deleting existing content.
- Keep the original standalone notebook accessible from its older resident
  interactions. The two presentations reuse one rendering implementation.
- Only discovered residents and player-known facts are shown. No hidden NPC
  secrets or new NPC state are revealed; switching passive Chronicle tabs does
  not cost game time or force save-state cloning. Clues retain their own
  existing interactive save behavior.
- Added accessible, localized search and no-match labels in FR/EN/ES/HU.

## Tests and release status

- JavaScript validator / full Tweego 2.1.1 commercial-rights build: PASS.
- Browser Chronicle v324 (search each letter, tabs persist, reset, privacy,
  standalone compatibility, desktop/mobile render): PASS.
- Existing Clues / NPC opportunities / district action results browser: PASS.
- Filtered Node test subset: 67 PASS, 0 failed.
- Translation audit: 52,080 values, 4 languages, PASS.
- The full 2,885-test Node suite was completed successfully across 16 shards,
  with 0 failures. Release status: **official development baseline**.
