# Translation structure

Translations are now kept with the system or district that uses them.
Each translated section has exactly four language files: English, French, Spanish and Hungarian.
The only shared file in `00-languages` is `00-i18n-core.js`, which contains the language runtime rather than story text.
There is no late override directory: corrections must be made directly in the relevant section and language file.

## Automated contracts

The release suite treats localization as code, not as a best-effort content pass:

- duplicate keys in any `Object.assign(setup.translations.<lang>, {...})` block are rejected before they can be overwritten silently;
- literal `setup.t("...")` keys must exist in EN/FR/ES/HU;
- template-string calls such as ``setup.t(`prefix.${id}`)`` are grouped into dynamic key families and every language must expose the same matching family;
- placeholders must remain compatible across languages;
- copied English prose is checked in French, Spanish and Hungarian;
- canonical SOUPIR terminology and source status live in `setup.Canon` (`10-core/06-canon-registry.js`).

Writers should consult the canon registry before introducing a new lore statement. A deliberately false belief or interview answer should remain identifiable as such instead of being reused as factual exposition.

