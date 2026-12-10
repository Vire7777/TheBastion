# SOUPIR: The Bastion - v0.2.083

Base v0.2.082. Increment +0.0.1. All earlier source files and binary assets retained.

## Playtester fixes

- Infirmary: first rescue still costs 35 tokens but has a 72-hour payment window; any second rescue creates an independent 48-hour invoice for 60 additional tokens. An unpaid invoice expires on its own deadline; instalments pay the nearest deadline first. Recovery screens now state the correct terms in EN/FR/ES/HU.
- Sleeping while extremely exhausted: starting real rest cancels a previously queued fatigue-only collapse; 2-hour naps now count as sleeping for fatigue recovery. Four- and eight-hour sleeps and sleeping outside also clear that pending fatigue collapse. Hunger, thirst, injury and medical risks are deliberately unaffected.

## Historical quality audit

- Localized content: repaired mismatched interpolation variables, corrected preferred Burner terminology, translated a copied English Spanish caption, expanded 28 previously abridged Spanish passages and 58 Hungarian passages, and corrected 20/25-minute visual labels to their actual 15-minute-grid duration.
- Gameplay clock: replaced off-grid literal time advances with 15-minute-aligned durations, preserving the existing rounded-up time costs.
- District architecture: removed direct use of CentralSquare market internals from insect-pit and gaming-supplies modules; these now call shared Housing purchasing/refresh services.
- Social knowledge: youth firsthand accounts follow actual chronological chapters. Follow-up testimony tests now verify the visible begin chapter rather than prematurely teaching a conclusion. Fixed a genuine leak: a youth who did not witness the recovery of a mislaid item cannot personally retell that recovery as a firsthand event.
- Social QA: updated historic two-producer expectations for the real intergenerational producer; mediator contracts allow non-mediating policies while rejecting partial mediator implementations; retired exact-text snapshots of intentionally rewritten voices in favor of current runtime completeness and consistency checks; distinguish incidental autonomous events from fabricated player knowledge in the long-run bot.
- Architecture QA: preserve deliberate documented overrides instead of requiring zero sanctioned extensions; district event checks validate exactly one matching district outcome while permitting other autonomous events.

## Verification and limitations

- 487 JS modules; source manifest/translation, 44-book-chapter library, audio-rights document and route audits pass.
- Targeted release checks: 8/8 new v083 tests, 173/173 historical failure-area tests, 324/324 broad thematic tests, 4/4 Chromium focus journeys for sleep/infirmary, pit, dealers/bar, and mafia succession, all completed successfully.
- Full 2,275-test Node suite NOT certified: a large run exceeded the environment time budget after 145 completed passes. Do not extrapolate its result.
- General Chromium smoke NOT certified: the older advanced Council investigation scenario still fails at a second witness interview. Also native HTTP/F5 persistence, Android WebView, and audio playback are not certified in this environment.
- Existing 143 playable media files (excluding index.html and README.txt), book references, and pinned benchmark V1 remain byte-identical.
