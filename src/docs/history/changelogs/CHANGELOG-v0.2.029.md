# SOUPIR: The Bastion — v0.2.029

## Precision audit, state simplification and displayed-testimony guards

**Development base:** v0.2.028. Full source release; no older development-save compatibility is required. No new game engine, social population, story facts, or adult mechanics involving minors.

- Audited the literal persistent state owners throughout the JavaScript codebase, in combination with conversation providers, EventLedger writes, time hooks, and the overlapping exact-code candidates. Reference locations and semantic dispositions are recorded in the QA inventory.
- Eliminated **five independent persistent roots**: `npcStoryVoices`, `npcLeaveConfidences242`, `npcLivedReactions240`, `npcRumourFollowups242`, and `residentEchoes`. Four distinct streams now live under the existing `SocialFabric021`; the former farewell root is folded into the existing voice stream as `leaveCount` and `leaveOffered`.
- Consolidated one shared daily reset for voice accounts and farewell invitations while retaining their two distinct budgets (three voluntary accounts and two farewell proposals). Removed four duplicate day getter methods and referred directly to the existing social-day function.
- Routed the adult street-rumour follow-up's **displayed** testimony through `SocialFabric021.publishSpoken`, instead of writing event knowledge and public names directly. The other named resident must actually be one of the two participants in that event.
- Applied the existing `SocialFabric021.wasRenderedTo` speaker/visible-text check to three former hand-written observers: story voices, lived reactions, and requested rumour follow-ups. No hidden preview grants first-hand testimony or a resident's identity; a reply in the wrong conversation is rejected.
- Bumped `socialFabric021` schema to **v9**. Historical tests that asserted the previous schema number were updated; their behavioural expectations were not relaxed. Old development-save sections are not migrated.
- **Retained** separate domain-owning roots for rumour circulation (`rumourState`), delayed propagation (`socialRipples`), player decisions (`npcOpportunities`), material coercion (`npcPowerLevers`), discovery objects, investigations, and other district systems. Their saved facts and scheduling semantics are not interchangeable with dialogue receipts.
- Added **17 targeted tests**, including cross-speaker checks, forged participant rejection, preview-only responses, hearing limits, age policy, persistence, idempotence, and daily expiry behaviour.

## Validation contracts

The release's QA package documents the precise limits of each completed check. The narrative simulation uses one deterministic seed for 60 days; the full world-state comparison uses one seed for 30 days. Neither alone establishes compatibility with the browser's persistent F5 reload on HTTP/HTTPS or with a native Android APK.

This is a removal and consolidation release, not a new story system or a promise that all semantically overlapping code has already been identified.
