# SOUPIR: The Bastion v0.2.064 — Open-ended goals and the housing extortion case

**Base:** v0.2.063, incremented by exactly 0.0.1; source ZIP is complete. No existing save-format upgrade is required during development.

## What changed

- Expanded the **existing Tasks registry** rather than adding a parallel quest system. Long-term goals have `deadline: null` and give no solution instructions: find steady employment; find accommodation if homeless; gain access to the Upper District after being refused at the gate; and aim at the **actual final career rank**, fetched from each trade's canonical grade data rather than guessed or hardcoded. A new career goal replaces the old one when changing jobs. Resignation **withdraws** the obsolete aspiration instead of recording a failure.
- Converted the **Housing** racket event into a personal, persistent case, scheduled several days after obtaining the first home. The same three adult collectors return weekly while unresolved, demanding three tokens per visit. Ordinary payment is survival/appeasement, **never a completed goal**; the task does not expire.
- The player can end the harassment by gathering three truly friendly adult supporters who explicitly agree to stand with them, reaching the collectors' separate boss via a trusted in-world informant and then securing their agreement (social relationship, negotiation or payment), or successfully confronting the collectors with developed combat ability. All routes share the same task state and persistent EventLedger consequences. Dead/missing participants are replaced as needed; secret identities are not magically exposed in task text.
- The housing collectors are cast from actual adult NPCs, expressly outside the Lower District street-gang eligibility pool. **No file under `81-lower-district` was changed.** The fast street extortion is a separate event with separate possible protagonists, casting, consequences and independent history.
- Added FR/EN/ES/HU task and dialogue copy, with no explicit walkthrough in the tasks journal.
- Kept `ongoing_stories` weight 20, SocialFabric, EventLedger, STANDARD V1 benchmark files, and existing audio/visual assets unchanged.

## Scope and testing

- This version adds the open goals and housing racket case, **not** a global achievements/trophies screen. That is a separate proposed feature.
- No large new authored quest system, mandatory steps, forced story resolutions, or universal daily deadlines were introduced.
- Focused regression tests include housing, career, task and gate logic, first scheduled visit, repeated payment, stable crew identities, distinct street casting, ally resolution, boss resolution, boss/informant knowledge and absent participants.
- Real Chromium isolated smoke, if reported separately, uses emulated web storage and cannot certify native F5 or Android WebView.
