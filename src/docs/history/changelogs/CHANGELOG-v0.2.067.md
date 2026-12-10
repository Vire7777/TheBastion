# SOUPIR: The Bastion — v0.2.067

Base: **v0.2.066**. Full-source, playable and QA releases.

## Global achievements (not tasks)

Removed two achievements that merely duplicate an initial task result:
- `firstHome` — *Un toit à soi*
- `firstJob` — *Gagner sa place*

Retained `upperAccess` — *De l'autre côté de la grille* — and all other previous achievements.

Six new achievements, based on actual game systems:
- `upperProperty` — *Les clefs du pouvoir*: purchase Upper District property (owning, not renting or staying in a hotel).
- `myceliumWater` — *Une gorgée de trop*: consume a dose of mycelium water, not just carry it.
- `patientRoot` — *La Racine patiente* [SECRET]: actually join via recruitment or initiation, not merely start with a fanatic background.
- `sabotage1` — *Le grain de sable*: cause an actual damaging sabotage through a player action.
- `sabotage25` — *La ville déréglée*: cause 25 actual player sabotages in **one campaign**. Autonomous NPC actions and failed attempts do not count; reloading old saves cannot replay the same receipt for additional credit.
- `serialKiller` — *Le fil du meurtrier* [SECRET]: correctly identify the serial killer, not merely encounter a crime scene.

Catalogue: **23 achievements, 5 secrets**. Added *Ombres du Bastion* category. FR/EN/ES/HU translations provided. Old independent global achievements storage key and previously unlocked badges are preserved. Removed milestones no longer appear in the gallery.

## Hooks and systems

- Source-of-truth receipts added only to successful existing property-purchase, drug-consumption, Patient Root, killer-identification and actual sabotage paths.
- The in-campaign sabotage action serial is persisted in existing world `sabotageEffects` to disallow duplicate award on older save reload. No new separate game quest/task system.
- Public playable bundle is compiled with `developerTools:false` (the prior v0.2.066 embedded public JS erroneously enabled developer tools). No runtime debug surfaces are exposed in this build.

## Validation and limitations

- JavaScript manifest validation: **417 modules**, PASS.
- Targeted Node tests: **28/28** including 12 new dedicated v067 tests, PASS.
- Wider regression tests: **206/206** in initial run before final minor tightening of the Patient Root starter-background guard; that final guard's dedicated tests passed. A later repeated broad run was interrupted, so it is not represented as a fresh full-suite pass.
- Headless Chromium + real SugarCube 2.30 HTML, focused menu/achievements smoke: PASS on final public bundle; 23 cards, 5 masked secrets, framed menu, book and trophy icons, unchanged clock, mock WebStorage persistence, public developer tools disabled.
- Full Chromium smoke printed `BROWSER SMOKE PASSED` and its assertions in an earlier execution, but the launcher did not terminate cleanly within its external deadline; not a certified complete clean run after the final public build.
- Native HTTP-origin F5, Android/WebView, full 1,946-test Node suite and reproducible 100-day STANDARD V1 campaign: **not run / not certified for this release**.
- Build assembled from SHA-256 verified compiled v066 SugarCube 2.30 HTML by replacing only embedded JavaScript with the rebuilt 417-module public bundle, preserving source CSS/passages and all original assets. Tweego not present in this runtime.
- `src/tests/benchmark-standard-v1/**` unchanged byte-for-byte.

## Ideas not implemented in this patch

`Become a smuggler` as a career progression and `Join the Council` as player membership need confirmed gameplay paths before achievements can truthfully recognize them. Starting as a smuggler is not itself a career milestone, and no fictional Council accession is created just to complete an achievement.
