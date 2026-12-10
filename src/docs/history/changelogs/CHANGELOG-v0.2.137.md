# SOUPIR: The Bastion v0.2.137 - Editorial style integration (2026-11-12)

Base: complete v0.2.136. Integrated the user-supplied Claude editorial pass developed on v0.2.128 by three-way comparison against the original full v0.2.128 archive; no rollback to 0.2.128 or 0.2.129.

## Changes
- Original editorial pass changed 301 existing source files (288 JS translation or narrative modules, 11 authored narrative .txt files and two frozen-corpus tests) and added a reference directory with a source-of-truth editorial override file.
- Backported changed source files that had not changed since v0.2.128; merged later edits into 29 overlapping files. For 12 overlapping files with 50 source merge hunks, applied non-overlapping editorial rewrites and retained the newer v0.2.136 wording where both sides altered the same key.
- Style pass improves contextual openings, dialogue, concrete physical reactions, tone, grammatical selectors and consistency across EN/FR/ES/HU. Includes the user-approved unchanged `story.missingCrate` and the revised `story.newcomerPrice`.
- Preserved the v0.2.129–v0.2.136 gameplay, inventory scavenging, Council, serial-killer chronicle, save persistence and all recent localization fixes. Graphics and audio are unchanged.
- Preserved updated dialogue snapshots for later corrected texts under reference/editorial/v0.2.137/preserved-v136-dialogue.json; the v045 regression suite now checks this precedence and accepts already-naturalized time references.

## Limitations
- This is an editorial merge of an earlier branch, not a new manual literary review of all 50,956 localized entries.
- Some 2026-11-12 v0.2.136 changes intentionally prevail over Claude's earlier proposed rewording. The original editorial note lists cases needing manual decisions about canon, untranslated older dialogue, and code/UI conditions; those are not silently changed by this backport.
- Tests/compilation and remaining limitations documented in the release QA report.
