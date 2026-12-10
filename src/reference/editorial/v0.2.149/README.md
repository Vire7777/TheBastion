# v0.2.149 — contextual narrative rewriting, batch 1

Authoritative before/after corpus: `AVANT_APRES.json` (six contextual events, 43 prose keys, four locales).

Source of runtime texts: `src/javascript/00-languages/{01,02,03,04}-i18n-{en,fr,es,hu}.js`.
These are literal localized game strings. Do not change event definitions to accommodate a sentence.
The context-event engine and the persistent-story graph remain exactly as in v0.2.148.

All choice labels, titles, game consequences and timing are preserved. Review the six event ids listed in `src/build/CHANGELOG-v0.2.149.md` before updating more context events.

Unfinished: the remaining contextual event families, dynamic dialogue, career/underworld/council specialized prose, intimacy scenes. The number 102 refers to registered contextual types, not 102 text keys.
