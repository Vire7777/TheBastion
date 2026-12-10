# SOUPIR: The Bastion — v0.3.3 (candidate)

Base: source v0.3.2 candidate. Only the shared Gazette purchase flow was modified.

## Gazette: one purchase per calendar day across all districts

- The identical Gazette edition is offered at Expedition Yard (2), Central Square (4), Lower District (10), and Upper District (13).
- A new saved state field `rumourState.lastGazettePurchaseDay` records the purchased edition's day.
- The option is hidden from all four panels after a successful purchase, and removed immediately from the current panel without forcing the player out of the Gazette modal.
- Direct or repeated purchase calls are blocked without charging another token or advancing time.
- Next calendar day, all normal sales points may offer the new edition again.
- At 23:45, the purchase is tied to the **issue day**, even when the 15-minute action crosses midnight; the Gazette title displays that issue day.
- Old saves can load: the missing state field is initialized through the normal default-state migration. It cannot reliably reconstruct a purchase made *before* this update on the same day, so the first newly tracked purchase may still be allowed once.
- One new functional error text was localized in French, English, Spanish and Hungarian for defensive direct-call handling.

## Item and trade review

- Folding knife: equippable tool; can be gifted; not part of the central market's ordinary resale catalog.
- Flint fire striker: giftable utility item; no directly selectable use action in inventory; no ordinary central resale.
- Glass marbles: artist material for multiple recipes, also listed in the Expedition Yard relic resale system.
- Heavy scrap cloth, salvaged metal: ingredients for existing artworks; not listed in normal central market resale catalog.
- The underworld warehouse fence can buy most removable, non-story items if the player is a member, the assigned seller is available and the treasury can pay.
- This release does not change ordinary item resale economics; further expansions should be approved separately.

## Verification

- Tweego 2.1.1 / SugarCube complete build: PASS.
- JS source manifest: 563 valid modules; event route audit: PASS.
- Node tests filtered to Gazette, rumour, knowledge and related cases: **112/112 PASS** (out of 2860 registered tests).
- Headless Chromium DOM test: PASS — option present on day 7, removed from current district on click, absent from all three other sales districts, repeat purchase refused, reappears on day 8.
- Complete 2860-test suite, native F5 roundtrip and Android physical device: NOT CERTIFIED.

## Exact source change surface

- `src/javascript/41-rumours/20-rumours-system.js`: purchase-day record and guard.
- `src/javascript/41-rumours/30-rumours-interface.js`: hide on successful purchase and correct edition display.
- `src/javascript/41-rumours/{00,01,02,03}-rumours-texts-{en,fr,es,hu}.js`: defensive message in four languages.
- `src/tests/suites/rumours.test.mjs`: three new tests.
- `src/version.json`: 0.3.3.
- `src/build/build/the-bastion.js` and SHA: updated generated bundle.
