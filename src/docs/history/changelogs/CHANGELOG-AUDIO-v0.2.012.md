# SOUPIR: The Bastion — Audio update v0.2.012

Date: 2026-10-30. Full source release based on v0.2.011.

## Artist choices

- The creator rejected the proposed French-speaking market sample and the two suggested incidental music pieces as unsuitable.
- The creator supplied `497421__richwise__very-busy-bar.wav` and approved that recording. This release uses its busy indistinct crowd ambience at the **market** in place of the former Thai market recording; no new composed music is added.
- **`field-lower-bar.ogg` remains byte-for-byte unchanged.** The creator stated that the jukebox is already cut from the supplied edit and is no longer audible. Its original Freesound page carried a third-party music warning. We removed the automatic commercial hold **on the creator's explicit attestation**, retaining historical source and risk notes; no independent waveform comparison or copyright assessment has been performed.

## Audio processing

- `field-market.ogg`: former Nakhas CC BY-NC 4.0 file removed/replaced in place; richwise CC0 original (Freesound 497421) converted from owner-uploaded WAV to stereo Vorbis OGG.
- Sample rate 44,100 Hz; equal-power 1.5-second overlap of ending and beginning to make a 59.358-second loop; gain x0.63 (~ -4dB), near earlier market loudness.
- New SHA-256 `ebb36bb3199654b16f429be4771bfd9df37447845f6ad1cf001b0f8f6c0c6a3e`.
- `field-lower-bar.ogg`: CHallSmith CC0 recording; unchanged SHA-256 `ba1332c56a59a7450258e3f4b78f9e887e78443486f98aca6aa264e546f945ed`.
- Original WAV SHA-256 `f956997eba88fab81ec677f20bff50b01a90cbe1470d0a5076b70e5b829d2ab7`.

## Registry and game credits

- `build/audio-rights.json`: 25/25 CC0/CC BY source licenses; new market provenance/hash; prior bar warning retained as `originalMusicWarning` with explicit owner attestation rather than `commercialHoldReason`.
- `build/check-audio-rights.mjs`: historical warning cannot be silently cleared without owner attestation, and unreviewed asset replacements still fail the hash gate.
- `PROVENANCE-AUDIO.md`, `ATTRIBUTIONS-AUDIO.md`, `SOURCES-AUDIO.md`, `LISEZ-MOI-AUDIO.txt`: corrected current documentation and retained old sample in history only.
- `javascript/10-core/11-scene-audio.js`: runtime sound-source comments, in-game CC0 credits, updated credits notes in EN/FR/ES/HU.
- Existing game systems, stories, NPCs, mentor turnover, demographics and Burner List parameters are unchanged.

## Review boundary

The commercially configured automated build passes the **source-license and attestation registry gate**, not an acoustic or legal audit of whether third-party jukebox music was fully removed. The published original CHallSmith sound page itself flags possible music rights. A final human listening check remains appropriate before a paid release.
