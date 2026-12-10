# SOUPIR v0.2.016 - dynamic ambient gestures

- Added 2 Freesound CC0 recordings as OGG: cris 167686 (10.5s concrete footsteps in upper/lower streets), j1987 573068 (15.2s page flipping in Council library). Both sources and original hashes included in the existing official registry.
- No new restaurant dining sound: the existing kevp888 CC BY 4.0 original already contains dishes and conversations; corrected its *almost silent* v0.2.015 OGG by re-encoding the same 75s-126s excerpt with +4 dB (mean -25.5 dBFS).
- Background hum/weather/local field recordings continue to loop separately. Ambient gestures now follow a private randomized 10-30s interval after the previous gesture ends; longer raw samples are capped at 12s playback. Scene exit/mute/hidden tab cancels timers and stops current cue.
- Coughs and writing join the shared per-scene gesture pool; independent overlapping schedules are no longer started. Ordinary cues are no longer capped at five per visit.
- Background organ music in upper streets plays at most once per visit, separately from footsteps. One-off and rare dramatic cues remain protected against overuse.
- Full source archive retains original books, images, and earlier recordings; 63 of 64 historical OGGs unchanged; dining room OGG repaired and rehashed.
