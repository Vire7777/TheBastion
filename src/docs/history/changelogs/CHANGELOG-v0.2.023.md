# SOUPIR: The Bastion — v0.2.023

## Shared social knowledge: one rendered-dialogue boundary

This is a consolidation release. It does not generate new inhabitants, new incidents, new quests, or additional world simulation. All 180 residents, existing social stories, age-specific boundaries, Burner Lists, family systems, and saved story facts are preserved.

### What changed

- The existing `ConversationProviders` registry now owns **one** post-render observer dispatch for the conversation UI. The UI no longer contains a lengthy hard-coded series of direct calls to adult, youth, private-confidence, biography, and rumour modules. The original observer ordering and final transient EventLedger presentation are preserved.
- The **adult** `NPCAutonomy.ask` action no longer reveals the other NPC's name or teaches an event when its reply is merely prepared. Its new `observeDisplayed` callback validates the source actor, counterpart, real event, and precise displayed text before a first-hand account enters the player's EventLedger knowledge. Names mentioned by the NPC are visible in the response but are not learned in state until the response is rendered.
- The existing `SocialFabric021` provides a small shared `publishSpoken` helper for first-hand accounts, so core adult accounts, youth accounts, delayed consequences, second perspectives, and spontaneous adult recollections share the same EventLedger teaching and name-disclosure implementation. It is not a third social scheduler.
- Adult and youth social-event production remains in `NPCAutonomy` and `YouthLives209`, with previously shared eligibility, pair selection, cooldown, RNG, and time hook routing unchanged from v0.2.022. Their remaining age-specific content is retained.
- Existing tests that incorrectly treated a prepared adult reply as player-observed have been updated to simulate the actual rendered reply. Direct previews and rumours do not silently become first-hand testimony.

### Safeguards and limitations

- A missing event cannot be taught, and the account of an unrelated NPC cannot be substituted for a real participant's account.
- Repeated rendering does not create duplicate knowledge, a second testimony, or another conversation diary record.
- Save/load roundtrips preserve the fact that the player heard the account, without storing a duplicate event ledger.
- The order of adult and youth world ticks is unchanged. No additional gameplay RNG draws are consumed.
- `ConversationProviders` is the pre-existing conversation extension point; `EventLedger` remains the only event and observer-knowledge ledger.
- `NPCAutonomy` and `YouthLives209` are **not yet a single content producer**. Subsequent versions should migrate their remaining discovery and consequence logic into shared utilities with parity tests, then remove obsolete branches. Do not create a new parallel engine.
- Native browser F5 with real persisted Web Storage and Android WebView remain outside the isolated browser test environment.

### Acceptance gates

- Twelve new regression cases for adult/youth rendered disclosure, rumour correction, non-omniscience, repeat rendering, fake speakers, and JSON save roundtrips.
- Full deterministic test campaign, commercial Tweego compilation, isolated Chromium smoke and parity simulation versus the previous release.
- Original books and 66 OGG source assets remain byte-for-byte unchanged.
