/* Test-only strict language selection. The game keeps its friendly English
 * fallback; QA must fail instead of silently measuring a different language. */
export const QA_LANGUAGE_CODES = Object.freeze(['en', 'fr', 'es', 'hu']);

export function selectAuditLanguage(setup, context, code = 'fr') {
    if (!QA_LANGUAGE_CODES.includes(code)) {
        throw new Error(`Unsupported QA locale ${JSON.stringify(code)}; choose ${QA_LANGUAGE_CODES.join(', ')}`);
    }
    const definitions = Object.entries(setup.languageDefinitions || {});
    const names = definitions.filter(([, info]) => info && info.code === code).map(([name]) => name);
    if (names.length !== 1) throw new Error(`Expected exactly one runtime language name for ${code}, found ${names.length}`);
    const name = names[0];
    context.settings.soupirLanguage = name;
    if (setup.getLanguageName() !== name || setup.getLanguage() !== code) {
        throw new Error(`QA locale mismatch: requested ${name}/${code}, runtime returned ${setup.getLanguageName()}/${setup.getLanguage()}`);
    }
    // A real rendered translation, rather than only a locale selector assertion.
    // This short UI label has a distinct translation in every supported locale.
    const key = 'ui.sidebar.saves';
    const expected = setup.translations[code]?.[key];
    const english = setup.translations.en?.[key];
    const visible = setup.getTranslation(key);
    if (typeof expected !== 'string' || visible !== expected || !visible.trim() || visible === `[${key}]`
        || (code !== 'en' && visible === english)) {
        throw new Error(`Locale ${code} did not render its own ${key}: ${JSON.stringify(visible)}`);
    }
    return { code, name, sentinelKey: key, sentinelText: visible };
}
