# SOUPIR: The Bastion — v0.2.043 (dialogue / voice editorial release)

**Base:** v0.2.042. **Version increment:** +0.0.1. Full `src/` archive; no pre-existing assets removed.

## What changed

- Rewrote 130 selections in 20 established everyday dialogue pools in **English, French, Spanish and Hungarian** without flattening personalities into uniform emotional archetypes.
- Rewrote 42 private-life story keys, 36 public sequel keys, 24 expedition/discovery/Hum response keys and nine public-event scenes **in each language**. These stories refer to the actual recorded cast, circumstances and world progress, rather than announcing an invented new physical location or miracle.
- Added 22 new lines per language, separating **conversations while the Hum is silent** from its **retrospective discussion**, adding distinct variants for nine character reactions and authentic first-person testimony when the speaker is the founder of a new belief. No NPC needs to know the cause of the Hum.
- Blocked generic opening/ambient/wellbeing templates about the audible Hum when the audio world's Hum is physically suspended. Existing player volume settings remain untouched.
- Fixed species and other canon labels being forced to French in discovery testimonies: the terminology now uses the player's selected language.
- Corrected a pre-existing duplicate first-name response in the Hungarian conversation bank.
- Added a persistent cross-language writing style guide at `src/docs/history/notes-techniques/DIALOGUE-STYLE-v0.2.043.md` and targeted tests in `src/tests/suites/human-dialogues-043.test.mjs`.

## Scope and limitations

This is a targeted but broad editorial revision, **not** an assertion that every old line across every game subsystem was rewritten. Long-term player knowledge, social roles, calendar logic, demographic rules and Haven biological provenance remain as in the prior version. The new dialogue lines do not create unrecorded occupations, mapped structures, cults or artifacts.

## Testing

Build and test evidence are included separately in the QA archive and delivery report. Native HTTP F5, Android/WebView and real loudspeaker playback have not been recertified here unless explicitly stated in the final report.
