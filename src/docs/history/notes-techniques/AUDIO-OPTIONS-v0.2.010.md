# Suggested CC0 audio for SOUPIR: The Bastion

**Historical proposals (dated earlier).** In the subsequent audio update the owner-selected richwise crowd WAV was installed for the market; the old CHallSmith bar OGG was retained after the owner confirmed editing out its jukebox. The other suggested recordings/music remain rejected or unused. The table below is preserved for history, not a current shipped-audio statement.

Prior note: **Proposals only.** None had been substituted when this page was written. Always audition a candidate and preserve its specific original source URL, sound ID, license and any transformation in audio-rights.json before replacing a track.

## First: repair the two known commercial blockers

| In-game scene / current sound | Candidate (author) | Source, duration and license | Recommendation |
| --- | --- | --- | --- |
| Market — `field-market.ogg` (CC BY-NC) | **MARKET** (SamuelGremaud), recorded at Sault in France | https://freesound.org/people/SamuelGremaud/sounds/544338/ ; 1:33, stereo, **CC0** | **Best real field recording.** Village market chatter, clean source, can be cropped and OGG-looped. Avoid any background recognizable music in selected extract. |
| Market — alternate | **CROWD** (SamuelGremaud), village market in southern France | https://freesound.org/people/SamuelGremaud/sounds/545756/ ; 2:47, **CC0** | Busier crowd sound. |
| Market — alternate, synthetic | **Outdoor Bazaar / Distant Crowd Market Ambience** (SFXMint) | https://sfxmint.com/sounds/market-ambience ; 16.6–20.6s loops, **CC0** claimed by supplier | Ready to loop; AI-generated, so less natural than field recording. Verify platform AI disclosure requirements if used. |
| Lower Bar — `field-lower-bar.ogg` (possible third-party jukebox recording) | **Very Busy Bar** (richwise) | https://freesound.org/people/richwise/sounds/497421/ ; 1:00.9, **CC0** | **Best bar candidate:** the recordist explicitly says **no music playing**. No jingles or songs to clear, unlike current file. |

## Optional *additional music* suggestions, not replacing existing tracks

- **Village Ruins**, isaiah658, CC0, ~2.2 MB OGG: https://opengameart.org/content/village-ruins . Melancholic music for loss, deportations, and aftermath of a List.
- **Dark Shrine Loop**, qubodup (remix of yd), CC0, ~679 KB OGG: https://opengameart.org/content/dark-shrine-loop . Restrained ritual ambience for the Patient Root or cult/cathedral, not an all-purpose song.
- **Dark Place (loop)**, SkyleTheFrench, CC0, ~1.8 MB OGG: https://opengameart.org/content/dark-place-loop . Dark ambient loop for an isolated late-night district.

## Integration checklist once selected

1. Audition the exact recording; even CC0 field recordings can include separate protected songs in the background.
2. Download the exact source and write its author, title, URL and source license to PROVENANCE-AUDIO.md and ATTRIBUTIONS-AUDIO.md.
3. Convert to an OGG of reasonable size, loop with a short crossfade as appropriate, and compare audible peaks and subjective loudness to other scenes.
4. Update build/audio-rights.json with the **actual OGG SHA-256** and licenses; remove commercial-use holds only after the newly shipped file is verified.
5. Run `node build/check-audio-rights.mjs --commercial` and browser audio smoke tests. Do not claim the block has been lifted until those pass.
