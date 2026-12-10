# SOUPIR: The Bastion — v0.2.058

Baseline: v0.2.057. The only gameplay adjustment is the ongoing-story selection weight.

- `setup.LivingStories.ONGOING_WEIGHT` increases from **10** to **20**. Opening families `relations`, `power`, and `community` retain weight **8**.
- The base contextual-event chance remains **5% per eligible action**; the new relative weight only changes which eligible event is selected *after* that chance succeeds.
- The `ongoing_stories` pool is still empty/ineligible when no eligible sequel exists, preserves the no-duplication guarantee, has no repetition penalty, and keeps already started stories open without the old 21-day expiry or six-story cap.
- NPC conversation arcs and their existing **10:8** weighting are unchanged, as are story content, cast/venue conditions, progression, memory retention, UI, and localization.
- Updated two existing regression expectations to explicitly require weight 20; no new tests added.
- This release does not claim that weight 20 is globally optimal; the requested choice is kept as the fixed setting for subsequent audits.
