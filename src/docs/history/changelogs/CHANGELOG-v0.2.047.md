# SOUPIR: The Bastion — v0.2.047

**Base:** v0.2.046 (full source retained). **Release:** 2 November 2026.

## Young residents retain their own unfinished stories

- A child or teenager who shared work, exclusion, blame, or an object dispute with another young resident can now have one **later, witnessed aftermath** if that companion is taken by the Burners. It is recorded as `companionAftershock` in the existing EventLedger; it neither invents a death nor rewrites the List.
- Only the actual surviving participant can speak this personal continuation. The record is created after a four-day delay, or later if the survivor is temporarily away on an expedition. The account reaches the player's notebook only **after its exact text has rendered** in a genuine conversation.
- Four localized, role-sensitive aftermath variants per language distinguish kindness from conflict and the initiator from the other participant, without sexual content or new NPCs.

## Narrative access and repetition

- Real, locally published youth rumours can circulate through existing Bastion conversations. Unpublished incidents remain unavailable, and the player learns a public rumour only after hearing the line.
- YouthLives and NarrativeAftermath now share a short-lived per-speaker/episode/day receipt. TwoPerspectives also consults this receipt. The same young person does not immediately repeat an incident through multiple channels. Crucially, asking for a **separate witness lead** remains available and was independently regression-tested.
- Generic Bastion/wellbeing talk gains two separately written replies for every temperament (warm, wary, hard) in each language: 48 additional lines across FR/EN/ES/HU. The existing 3-way choice is now a 5-way choice. No personal history is fabricated to create variety.
- An additional test ensures the ordinary story bridge does not reveal an unknown resident's name during preview.

## Testing

- 1,735 / 1,735 Node regression tests passed, 69 logical shards. Two CPU-heavy shards were executed in **two documented slices each**; test coverage and the sum were independently verified.
- Nine new dedicated tests for narrative aftershock, List provenance, absence, account-display knowledge, deduplication, localized copy, rumour receipt, preview secrecy, and diversity.
- Tweego 2.1.1 compiled the complete story with 404 JavaScript modules and 98 declared runtime assets.
- Chromium: public gathering v040, private lives v041, world discoveries/Bourdon v042, human voices v044, and general smoke all passed on final HTML. The specialised v045 browser flow was **incomplete due to timeout**, not counted as passed.
- The separate 180-day narrative simulation reached day 60 without a reported simulation exception before the execution limit terminated it. **No 180/365-day certification or measured save-speed improvement is claimed.**

## Not changed

- Population rules and Burners' list; original novels/manuscripts; source and licenses for 66 OGG tracks; Haven ecological provenance; sexuality/minor guardrails; saved-game compatibility is not promised during development.

## Remaining work

- Reproduce Claude's original rare `topic247` name-knowledge alerts with the same world seeds. The targeted preview test passes, but this does not eliminate all possible cross-provider paths.
- Independently assess biographical coherence, narrative reach across real 45-day player paths, original youth witness defects in atypical threads, and long-run EventLedger size/performance beyond day 60.
