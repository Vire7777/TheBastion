# SOUPIR: The Bastion v0.2.065 — Global Achievements

- Added 19 achievements across Survival, Life in the Bastion, Exploration and Expeditions, Combat, and Discoveries; three are concealed until earned.
- Added a dedicated, accessible, responsive Achievements gallery in the SugarCube main menu **directly above Settings**, independent of any individual character or saved game.
- Each visible achievement displays progress, its goal, unlock status, and localized name and description in French, English, Spanish, and Hungarian. The gallery also shows an overall unlocked count and category filters.
- Achievement progression is stored under an independent versioned Web Storage key, not in SugarCube saves. Unlocks persist across game deaths and new campaigns in the same browser/origin; clearing site data also clears them. Unavailable storage is reported and falls back to the current session.
- Survival achievements track the highest number of full days survived by a single character (7/30/100/300), not days artificially summed across campaigns. District discovery accumulates distinct visited locations. Expeditions and fight victories use stable per-campaign receipt IDs, preventing replay or save reload double counting.
- Expedition achievements are awarded only when the player actually returns; fight achievements only on actual player victories; world discovery achievements only after a report is displayed and its information learned by the player. A secret milestone records witnessing the Hum go silent.
- Reused the current world time hooks and existing expedition, combat, career, Housing, and discovery systems; no separate quest registry and no alteration of gameplay RNG or rewards.
- Added focused regression tests and a real Chromium main-menu/panel smoke assertion. STANDARD V1 remains byte-identical.

Note: These achievements are local-browser progress, not cloud-account sync. Native HTTP F5 and Android/WebView storage require separate certification.
