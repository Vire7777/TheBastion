# SOUPIR: The Bastion v0.2.066 — Sidebar menu consistency

Base: full source v0.2.065. This is a focused UI-only patch.

- Fixed the unframed Library menu entry and stray list bullet: the `li` now lives inside SugarCube's `ul#menu-core`, alongside Save, Options and Restart.
- The menu is ordered Saves, Achievements, Library, Options, Restart. Both `mountMenu()` functions preserve this order regardless of remount order.
- Added monochrome trophy and book icons to Achievements and Library, matching sidebar text color, with inline CSS SVG silhouettes (no new external assets).
- Preserved all languages and click behavior, browser localStorage handling, saves and achievements data; no gameplay systems or benchmark code changed.
- Updated Chromium smoke to assert the actual DOM order, presence of both icons and clickable library; added six Node tests.

HTML build note: the already compiled v065 SugarCube 2.30 shell was reused after confirming the source v065 bundle matched the embedded v065 bundle byte-for-byte; then the complete v066 JS bundle and updated source CSS were substituted. This environment did not have the Tweego executable; the result is checked against actual Chromium, but it was not rebuilt through Tweego from scratch.
