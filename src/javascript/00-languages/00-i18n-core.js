"use strict";

/*
 * SOUPIR: The Bastion
 * Central multilingual runtime for story text and custom interfaces.
 *
 * English is the fallback language. The selected language is stored through
 * SugarCube's Settings API and may be changed either from the intro screen or
 * from the Settings menu.
 */

setup.translations = setup.translations || {};
/* Language packs may arrive after the main bundle: every dictionary exists
 * from the start so modules may add keys to it before its pack is applied. */
["en", "fr", "es", "hu"].forEach(code => {
    setup.translations[code] = setup.translations[code] || {};
});

/* Per-language packs (see src/build/language-packs.mjs).
 * setup.LANGUAGE_PACKS is generated: [] when every language is in the main
 * bundle (tests, single-file builds), ["fr", "es", "hu"] when the build moved
 * those texts to assets/i18n/<code>.js. The page head preloads the pack for
 * the remembered language; any other one is fetched when it is selected. */
setup.LanguagePacks = {
    STORAGE_KEY: "soupir-the-bastion.language",
    _applied: new Set(),
    /* Packs that come from another build of this same version. */
    mismatched: new Set(),
    /* Increases whenever a pack adds texts, for caches built from them. */
    revision: 0,
    _pending: Object.create(null),
    isSplit(code) {
        return Array.isArray(setup.LANGUAGE_PACKS) && setup.LANGUAGE_PACKS.includes(code);
    },
    isReady(code) {
        return !setup.LanguagePacks.isSplit(code) || setup.LanguagePacks._applied.has(code);
    },
    /* Runs a registered pack once. A pack from another game version is
     * refused: its texts would not match this build. */
    apply(code) {
        const packs = typeof window !== "undefined" ? window.SoupirLanguagePacks : undefined;
        const pack = packs && packs[code];
        if (!pack || setup.LanguagePacks._applied.has(code)) return setup.LanguagePacks.isReady(code);
        if (pack.version !== setup.GAME_VERSION) {
            console.warn(`Language pack ${code} is for version ${pack.version}, not ${setup.GAME_VERSION}.`);
            return false;
        }
        /* Same version number but another build: its texts still help more than
         * English alone, but some will be missing. Say so on screen. */
        if (setup.BUILD_ID && pack.build !== setup.BUILD_ID) {
            console.warn(`Language pack ${code} comes from build ${pack.build || "unknown"}, not ${setup.BUILD_ID}.`);
            setup.LanguagePacks.mismatched.add(code);
        }
        pack.apply(setup);
        setup.LanguagePacks._applied.add(code);
        setup.LanguagePacks.revision += 1;
        return true;
    },
    applyPreloaded() {
        const packs = typeof window !== "undefined" ? window.SoupirLanguagePacks : undefined;
        if (packs) Object.keys(packs).forEach(code => setup.LanguagePacks.apply(code));
    },
    /* Calls back immediately when the language is available, otherwise once
     * its pack has loaded. If loading fails, English fallbacks stay visible. */
    whenReady(code, callback) {
        if (setup.LanguagePacks.isReady(code)) {
            callback();
            return;
        }
        const pending = setup.LanguagePacks._pending;
        if (!pending[code]) {
            const version = encodeURIComponent([setup.GAME_VERSION, setup.BUILD_ID].filter(Boolean).join("-"));
            pending[code] = (typeof importScripts === "function"
                ? importScripts(`assets/i18n/${code}.js?v=${version}`)
                : Promise.reject(new Error("importScripts is unavailable")))
                .then(() => setup.LanguagePacks.apply(code))
                .catch(error => {
                    console.error(`Language pack ${code} could not be loaded.`, error);
                    delete pending[code];
                    return false;
                });
        }
        pending[code].then(() => callback());
    },
    remember(code) {
        try {
            if (typeof localStorage !== "undefined") localStorage.setItem(setup.LanguagePacks.STORAGE_KEY, code);
        } catch (error) { /* Private mode or a WebView without storage. */ }
    }
};

setup.languageDefinitions = {
    English: { code: "en", label: "English" },
    Français: { code: "fr", label: "Français" },
    Español: { code: "es", label: "Español" },
    Magyar: { code: "hu", label: "Magyar" }
};

/* Only the default changes. An explicitly saved SugarCube language setting
 * always wins, and a language preference never replays the active passage. */
setup.detectBrowserLanguageName = function () {
    if (typeof navigator === "undefined") return "English";
    try {
        const candidates = Array.isArray(navigator.languages) && navigator.languages.length
            ? navigator.languages : [navigator.language];
        const supported = { fr: "Français", es: "Español", hu: "Magyar", en: "English" };
        for (const language of candidates) {
            const code = String(language || "").split(/[-_]/)[0].toLowerCase();
            if (Object.prototype.hasOwnProperty.call(supported, code)) return supported[code];
        }
    } catch (error) { /* The browser language may be inaccessible in a WebView. */ }
    return "English";
};

setup.getLanguageName = function () {
    const selected = (typeof settings !== "undefined" && settings.soupirLanguage)
        ? settings.soupirLanguage
        : "English";
    return Object.prototype.hasOwnProperty.call(setup.languageDefinitions, selected)
        ? selected
        : "English";
};

setup.getLanguage = function () {
    return setup.languageDefinitions[setup.getLanguageName()].code;
};

/* Wiki markup in the translation templates is authored content. Values coming
 * from saved games are NOT authored markup and must stay literal text. Encoding
 * every code point means SugarCube never sees <<macros>>, [[links]], HTML tags,
 * or interpolated apostrophes as Wikifier source. The DOM decodes the entities
 * after Wikifier parsing, preserving the actual displayed name. */
setup.escapeWikiValue = function (value) {
    return Array.from(String(value)).map(character => `&#${character.codePointAt(0)};`).join("");
};

/* Author-controlled full-word variants. Never parse interpolated names: the
 * inflection is resolved on the template BEFORE saved-game values arrive.
 * [[player|masculine|feminine|neutral]]: the neutral form is used when no character exists yet.
 * Other named roles may be given explicitly as variables.genders[role]. */
setup.inflectTranslationGender = function (template, replacements) {
    // v0.3.94: every language may agree a word with a named role (he/she, -o/-a).
    if (!String(template).includes("[[")) return String(template);
    const actor = typeof setup.PlayerState !== "undefined" && typeof setup.PlayerState.character === "function"
        ? setup.PlayerState.character() : null;
    const genders = replacements && replacements.genders && typeof replacements.genders === "object"
        ? replacements.genders : {};
    return String(template).replace(/\[\[([a-zA-Z][a-zA-Z0-9_]*)\|([^|\]]*)\|([^|\]]*)(?:\|([^|\]]*))?\]\]/g,
        (full, role, masculine, feminine, neutral) => {
            let gender = role === "player" ? (actor && actor.creationComplete === true ? actor.sex : null) : genders[role];
            if (role !== "player" && !Object.prototype.hasOwnProperty.call(genders, role)) {
                // v0.4.0: a role given only as a resident's name ({name}, {owner}...) agrees with that resident.
                const value = replacements ? replacements[role] : undefined;
                if (typeof value !== "string" || !value.trim()) return full;
                gender = setup.residentSexByName(value);
            }
            if (gender === "female") return feminine;
            if (gender === "male") return masculine;
            return neutral !== undefined ? neutral : masculine;
        });
};

/* v0.4.0: resident shown under this name (first or full name), or null. */
setup.residentByName = function (value) {
    const wanted = String(value).replace(/<[^>]*>/g, "").replace(/&#(\d+);/g, (m, code) => String.fromCodePoint(Number(code))).trim();
    if (!wanted) return null;
    const pop = typeof setup.NPCState !== "undefined" && typeof setup.NPCState.population === "function"
        ? (setup.NPCState.population() || []) : [];
    return pop.find(p => p && (p.firstName === wanted || p.name === wanted
        || (p.firstName && p.lastName && p.firstName + " " + p.lastName === wanted))) || null;
};

/* v0.4.0: "hard", "soft" or null. Harsh residents: aggressive, cold, domineering.
 * Gentle ones: empathetic and calm. Most people are neither. */
setup.residentTone = function (person) {
    if (!person) return null;
    const p = person.personality || {};
    const n = (v, d = 50) => Number.isFinite(Number(v)) ? Number(v) : d;
    const traits = new Set(Array.isArray(person.traits) ? person.traits : []);
    const aggression = n(p.aggression), empathy = n(p.empathy);
    if (aggression >= 72 || empathy <= 20 || ["hotTempered", "domineering", "sadistic", "abusive"].some(t => traits.has(t))) return "hard";
    if ((empathy >= 66 && aggression <= 40) || ["kind", "empathetic", "generous"].some(t => traits.has(t))) return "soft";
    return null;
};

setup.textToneFor = function (replacements) {
    if (!replacements) return null;
    if (replacements.tone === "hard" || replacements.tone === "soft") return replacements.tone;
    for (const role of ["name", "npc", "actor", "person"]) {
        const value = replacements[role];
        if (typeof value === "string" && value.trim()) {
            const person = setup.residentByName(value);
            if (person) return setup.residentTone(person);
        }
    }
    return null;
};

/* v0.4.0: sex of the resident shown under this name (first or full name), or null. */
setup.residentSexByName = function (value) {
    const found = setup.residentByName(value);
    return found && (found.sex === "female" || found.sex === "male") ? found.sex : null;
};

/* N8: A passage contains two kinds of translated strings: the <<i18n>>
 * elements that already carry their keys, and text nodes created by dynamic
 * district JavaScript / <<print setup.t(...)>>. Record the latter translation
 * calls (not the DOM state) so switching languages can update *only* visible
 * text nodes without replaying passage code or recreating click handlers.
 * Cache is bounded and discarded at the next passage transition. */
setup._liveTranslationCalls = Object.create(null);
setup._liveTextBindings = new WeakMap();
setup._liveAttributeBindings = new WeakMap();
setup._lastAppliedLanguage = null;
setup.captureLiveTranslation = function (language, key, variables, text) {
    if (typeof text !== "string" || text.length < 3 || text.length > 1800
        || /^\{[A-Za-z_][A-Za-z0-9_]*\}$/.test(String(setup.translations[language]?.[key] || ""))) return;
    const calls = setup._liveTranslationCalls[language] || (setup._liveTranslationCalls[language] = new Map());
    const existing = calls.get(text) || [];
    /* Different keys can legitimately have identical English text. Keep all
     * candidates and translate only if they agree in the destination language. */
    if (!existing.some(candidate => candidate.key === key && JSON.stringify(candidate.variables) === JSON.stringify(variables))) {
        if (existing.length < 8) existing.push({ key, variables: Object.assign({}, variables || {}) });
        calls.set(text, existing);
    }
    if (calls.size > 3500) calls.delete(calls.keys().next().value);
};

/* force: the language did not change but its pack has just arrived, so
 * text rendered with English fallbacks is translated again. */
setup.refreshDynamicTranslations = function (previousLanguage, force = false) {
    if (!previousLanguage || (previousLanguage === setup.getLanguage() && !force)
        || typeof document === "undefined" || typeof document.createTreeWalker !== "function") return;
    const calls = setup._liveTranslationCalls[previousLanguage];
    const roots = document.querySelectorAll("#passages, .soupir-modal-backdrop");
    const translate = (original, binding) => {
        const source = String(original || "");
        if (!source.trim()) return null;
        const candidates = binding || (calls && calls.get(source.trim()));
        if (!candidates || !candidates.length) return null;
        const outputs = candidates.map(candidate => setup.getTranslation(candidate.key, candidate.variables));
        if (outputs.some(value => value !== outputs[0])) return null;
        return { output: outputs[0], candidates };
    };
    Array.from(roots).forEach(root => {
        if (!root) return;
        const walker = document.createTreeWalker(root, 4);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(node => {
            const parent = node.parentElement;
            if (!parent || (typeof parent.closest === "function"
                && parent.closest("[data-soupir-i18n-key], script, style, textarea, [contenteditable]"))) return;
            const original = node.nodeValue;
            const result = translate(original, setup._liveTextBindings.get(node));
            if (!result) return;
            const start = original.match(/^\s*/)[0];
            const end = original.match(/\s*$/)[0];
            node.nodeValue = start + result.output + end;
            setup._liveTextBindings.set(node, result.candidates);
        });
        /* Some JS-rendered actions use translated tooltips rather than text. */
        const nodesWithAttributes = typeof root.querySelectorAll === "function"
            ? Array.from(root.querySelectorAll("[title], [aria-label], [placeholder], [data-tooltip]")) : [];
        nodesWithAttributes.forEach(element => {
            const bindings = setup._liveAttributeBindings.get(element) || {};
            ["title", "aria-label", "placeholder", "data-tooltip"].forEach(name => {
                if (!element.hasAttribute(name)) return;
                const result = translate(element.getAttribute(name), bindings[name]);
                if (!result) return;
                element.setAttribute(name, result.output);
                bindings[name] = result.candidates;
            });
            setup._liveAttributeBindings.set(element, bindings);
        });
    });
};

setup.getTranslation = function (key, variables, fallback, wikiSafe = false) {
    const language = setup.getLanguage();
    const currentDictionary = setup.translations[language] || {};
    const englishDictionary = setup.translations.en || {};

    let text = currentDictionary[key];

    if (text === undefined) {
        text = englishDictionary[key];
    }

    if (text === undefined) {
        text = fallback !== undefined ? fallback : `[${key}]`;
        if (fallback === undefined) {
            console.warn(`Missing translation: ${key}`);
        }
    }

    const replacements = Object.assign({}, variables || {});
    const bastionName = typeof State !== "undefined"
        ? setup.WorldState.get("bastionName", "")
        : "";
    if (
        !Object.prototype.hasOwnProperty.call(replacements, "bastionName")
        && typeof bastionName === "string"
        && bastionName
    ) {
        replacements.bastionName = bastionName;
    }

    /* v0.4.0: daily variants. "key~2", "key~3"... are other wordings of the
     * same outcome. One is chosen per in-game day, in turn, so a job does not
     * end on the same paragraph every evening. */
    /* v0.4.0: tone. "key@hard" / "key@soft" are the same scene told by a
     * harsh or a gentle resident; the resident is the one named in the text. */
    if (!wikiSafe && (currentDictionary[key + "@hard"] !== undefined || currentDictionary[key + "@soft"] !== undefined)) {
        const tone = setup.textToneFor(replacements);
        if (tone && typeof currentDictionary[key + "@" + tone] === "string") text = currentDictionary[key + "@" + tone];
    }
    if (!wikiSafe && currentDictionary[key + "~2"] !== undefined) {
        text = setup.pickTextVariant(key, text, currentDictionary, replacements);
    }
    /* Gender markers belong to the trusted language template, never to a
     * player- or NPC-supplied interpolation. */
    text = setup.inflectTranslationGender(text, replacements);
    if (language === "fr") {
        // Generic anonymous descriptions are lower-cased after articles;
        // proper names beginning with Y (Yuri) or aspirated H (Henrik) are
        // never elided merely because the first letter looks vowel-like.
        text = String(text).replace(/\b(à|avec)\s+\{([a-zA-Z][a-zA-Z0-9_]*)\}/gi,
            (whole, prep, key) => {
                const value = replacements[key];
                if (typeof value !== "string" || !/^(une|un)\s/i.test(value)) return whole;
                replacements[key] = value[0].toLowerCase() + value.slice(1);
                return whole;
            });
        text = String(text).replace(/\b(de|que)\s+\{([a-zA-Z][a-zA-Z0-9_]*)\}/gi,
            (whole, word, key) => {
                if (!Object.prototype.hasOwnProperty.call(replacements, key)) return whole;
                const value = String(replacements[key] || "");
                if (!/^[aàâäeéèêëiîïoôöuùûü]/i.test(value)
                    && !/^h[a-z]/.test(value)) return whole;
                const prefix = word.toLowerCase() === "que" ? "qu'" : "d'";
                // Anonymous descriptions often start with a capital letter:
                // 'Une femme...' is not a proper name. Write 'd'une femme',
                // never 'd'Une femme', while preserving real proper names.
                if (/^(une|un)\s/i.test(value)) {
                    const adjusted = value[0].toLowerCase() + value.slice(1);
                    return prefix + (wikiSafe ? setup.escapeWikiValue(adjusted) : adjusted);
                }
                return prefix + `{${key}}`;
            });
    }

    const translated = String(text).replace(/\{([a-zA-Z0-9_]+)\}/g, (match, variableName, offset, whole) => {
        if (!Object.prototype.hasOwnProperty.call(replacements, variableName)) return match;
        let value = String(replacements[variableName]);
        // v0.4.3: an unknown resident is a description ("Une femme, de petite
        // taille..."). In the middle of a sentence it takes no capital.
        if (/^(?:Une?|Una|An?|Egy) \p{Ll}/u.test(value) && /[\p{Ll},] $/u.test(whole.slice(Math.max(0, offset - 2), offset))) {
            value = value[0].toLowerCase() + value.slice(1);
        }
        return wikiSafe ? setup.escapeWikiValue(value) : value;
    });
    // Hungarian definite article depends on the spoken initial sound of an
    // ordinal. The templates use numbers: első (1), ötödik (5), ötven- (50s)
    // begin with a vowel; kettő/három/hat etc. begin with consonants.
    const finalText = language === "hu"
        ? translated.replace(/\b([Aa]) (\d+)\. nap(on| óta)\b/g, (whole, article, digits, suffix) => {
            const n = Number(digits);
            const vowel = n === 1 || n === 5 || (n >= 50 && n <= 59);
            const prep = vowel ? (article === "A" ? "Az" : "az") : article;
            return `${prep} ${digits}. nap${suffix}`;
        }) : language === "fr" && key === "expedition.burner.demand.youngWomen"
            && Number(replacements.count) === 1
                ? translated.replace("1 jeunes femmes majeures", "1 jeune femme majeure")
                : translated;
    // Correct common French numeric agreement in rendered UI without
    // rewriting hundreds of historic story templates.
    let agreedText = language === "fr" ? finalText
        // Numeric agreement for variable payment/quantity templates. One or
        // any positive fractional amount below one takes the singular.
        .replace(/\b(\d+(?:[,.]\d+)?)\s+(jeton|ration|gourde|tentative|jour)\(s\)/gi,
            (_m, n, noun) => `${n} ${Number(n.replace(",", ".")) > 1 || Number(n.replace(",", ".")) === 0 ? noun + "s" : noun}`)
        .replace(/\b(\d+(?:[,.]\d+)?)\s+jetons\b/gi,
            (_m,n) => `${n} ${Number(n.replace(",", ".")) > 1 || Number(n.replace(",", ".")) === 0 ? "jetons" : "jeton"}`)
        .replace(/\b1\s+disponible\(s\)/gi, "1 disponible")
        .replace(/\b1\s+gourde\(s\)/gi, "1 gourde") : finalText;
    // Optional plural suffixes in legacy templates are meant for variable
    // quantities, not for the final UI. Resolve these conservatively after
    // interpolation in all four languages; Hungarian nouns stay singular
    // after numeric quantities. Do not touch nonnumeric prose or gender tags.
    agreedText = agreedText.replace(/(\d+(?:[,.]\d+)?)\s+([\p{L}]+)\((s|es|k|ok|ak|ek|ök)\)/gu,
        (whole, digits, stem, suffix) => {
            const amount = Number(digits.replace(",", "."));
            if (!Number.isFinite(amount)) return whole;
            const noun = language === "hu" || amount === 1 || (language === "fr" && amount > 0 && amount < 1)
                ? stem : stem + suffix;
            return `${digits} ${noun}`;
        });
    if (language === "en") agreedText = agreedText.replace(/\b1\s+tokens\b/gi, "1 token");
    if (language === "es") agreedText = agreedText.replace(/\b1\s+fichas\b/gi, "1 ficha");
    if (language === "fr") agreedText = agreedText.replace(/\b1\s+rations\b/gi, "1 ration");
    if (language === "fr" && /^(npc\.(continuity|destiny|reaction|lived)|npcLife|npcLived)/i.test(key)) {
        // Archive day numbers for systemic bookkeeping, not spoken dialogue.
        agreedText = agreedText
            .replace(/\bma parole du jour \d+\b/gi, "ma parole donnée alors")
            .replace(/\bdepuis le jour \d+\b/gi, "depuis cette affaire")
            .replace(/\baprès le jour \d+\b/gi, "après cet épisode")
            .replace(/\bau jour \d+\b/gi, "ce jour-là")
            .replace(/\ble jour \d+\b/gi, "ce jour-là")
            .replace(/\bdu jour \d+\b/gi, "de ce jour-là")
            .replace(/(^|[.!?]\s+|[«\"])(ce jour-là)/g, (_m, prefix, phrase)=>prefix+"Ce jour-là");
    }
    if (!wikiSafe) setup.captureLiveTranslation(language, key, replacements, agreedText);
    return agreedText;
};

setup.textVariantHash = function (key) {
    let hash = 0;
    for (const ch of String(key)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return hash;
};
/* A colleague present at the player's workplace, named in some variants. */
setup.workColleague = function (key) {
    try {
        if (!setup.NPCState || !setup.WorldState || typeof setup.WorldState.locationId !== "function") return null;
        const here = Number(setup.WorldState.locationId());
        const people = setup.NPCState.population().filter(p => p && p.alive !== false && Number(p.age) >= 16
            && p.state && Number(p.state.currentLocation) === here && p.state.activity === "working")
            .sort((a, b) => String(a.id).localeCompare(String(b.id)));
        if (!people.length) return null;
        const day = Number(setup.WorldState.get("day", 1)) || 1;
        const p = people[(day * 7 + setup.textVariantHash(key)) % people.length];
        return { name: p.firstName || p.name || "", sex: p.sex };
    } catch (error) { return null; }
};
setup.pickTextVariant = function (key, text, dictionary, replacements) {
    const variants = [text];
    for (let i = 2; i < 10 && dictionary[key + "~" + i] !== undefined; i++) variants.push(dictionary[key + "~" + i]);
    if (variants.some(v => String(v).includes("{colleague}")) && !replacements.colleague) {
        const colleague = setup.workColleague(key);
        if (colleague && colleague.name) {
            replacements.colleague = colleague.name;
            replacements.genders = Object.assign({}, replacements.genders || {}, { colleague: colleague.sex });
        }
    }
    const pool = variants.filter(v => replacements.colleague || !String(v).includes("{colleague}"));
    if (!pool.length) return text;
    const day = typeof State !== "undefined" ? Number(setup.WorldState.get("day", 1)) || 1 : 1;
    return pool[(day + setup.textVariantHash(key)) % pool.length];
};

setup.t = setup.getTranslation;
setup.tWiki = function (key, variables, fallback) {
    return setup.getTranslation(key, variables, fallback, true);
};

setup.nativeUiTranslations = {
    en: {
        savesTitle: "Saves",
        savesLabelAuto: "Autosave",
        savesLabelDelete: "Delete",
        savesLabelExport: "Save to Disk…",
        savesLabelImport: "Load from Disk…",
        savesLabelLoad: "Load",
        savesLabelClear: "Delete All",
        savesLabelSave: "Save",
        savesLabelSlot: "Slot",
        savesUnavailable: "No save slots found…",
        settingsTitle: "Settings",
        settingsOff: "Off",
        settingsOn: "On",
        settingsReset: "Reset to Defaults",
        restartTitle: "Restart",
        restartPrompt: "Are you sure that you want to restart? Unsaved progress will be lost.",
        cancel: "Cancel",
        close: "Close",
        ok: "OK",
        macroBackText: "Back",
        macroReturnText: "Return"
    },
    fr: {
        savesTitle: "Sauvegardes",
        savesLabelAuto: "Sauvegarde automatique",
        savesLabelDelete: "Supprimer",
        savesLabelExport: "Enregistrer sur le disque…",
        savesLabelImport: "Charger depuis le disque…",
        savesLabelLoad: "Charger",
        savesLabelClear: "Tout supprimer",
        savesLabelSave: "Sauvegarder",
        savesLabelSlot: "Emplacement",
        savesUnavailable: "Aucune sauvegarde disponible…",
        settingsTitle: "Options",
        settingsOff: "Désactivé",
        settingsOn: "Activé",
        settingsReset: "Réinitialiser",
        restartTitle: "Recommencer",
        restartPrompt: "Voulez-vous vraiment recommencer ? Toute progression non sauvegardée sera perdue.",
        cancel: "Annuler",
        close: "Fermer",
        ok: "OK",
        macroBackText: "Retour",
        macroReturnText: "Retour"
    },
    es: {
        savesTitle: "Partidas guardadas",
        savesLabelAuto: "Guardado automático",
        savesLabelDelete: "Eliminar",
        savesLabelExport: "Guardar en disco…",
        savesLabelImport: "Cargar desde disco…",
        savesLabelLoad: "Cargar",
        savesLabelClear: "Eliminar todo",
        savesLabelSave: "Guardar",
        savesLabelSlot: "Ranura",
        savesUnavailable: "No se encontraron partidas guardadas…",
        settingsTitle: "Opciones",
        settingsOff: "Desactivado",
        settingsOn: "Activado",
        settingsReset: "Restablecer valores predeterminados",
        restartTitle: "Reiniciar",
        restartPrompt: "¿Seguro que quieres reiniciar? Se perderá todo el progreso no guardado.",
        cancel: "Cancelar",
        close: "Cerrar",
        ok: "Aceptar",
        macroBackText: "Atrás",
        macroReturnText: "Volver"
    },
    hu: {
        savesTitle: "Mentések",
        savesLabelAuto: "Automatikus mentés",
        savesLabelDelete: "Törlés",
        savesLabelExport: "Mentés lemezre…",
        savesLabelImport: "Betöltés lemezről…",
        savesLabelLoad: "Betöltés",
        savesLabelClear: "Összes törlése",
        savesLabelSave: "Mentés",
        savesLabelSlot: "Hely",
        savesUnavailable: "Nem található mentés…",
        settingsTitle: "Beállítások",
        settingsOff: "Ki",
        settingsOn: "Be",
        settingsReset: "Alapértékek visszaállítása",
        restartTitle: "Újrakezdés",
        restartPrompt: "Biztosan újra akarod kezdeni? A nem mentett haladás elvész.",
        cancel: "Mégse",
        close: "Bezárás",
        ok: "Rendben",
        macroBackText: "Vissza",
        macroReturnText: "Vissza"
    }
};

setup.applyNativeUiLanguage = function () {
    const language = setup.getLanguage();
    const dictionary = setup.nativeUiTranslations[language] || setup.nativeUiTranslations.en;

    if (typeof l10nStrings !== "undefined") {
        Object.entries(dictionary).forEach(([key, value]) => {
            l10nStrings[key] = value;
        });
    }

    document.documentElement.lang = language;
    setup._lastAppliedLanguage = language;
    setup.LanguagePacks.remember(language);

    const savesLink = document.querySelector("#menu-item-saves a");
    const settingsLink = document.querySelector("#menu-item-settings a");
    const restartLink = document.querySelector("#menu-item-restart a");

    if (savesLink) {
        savesLink.textContent = setup.t("ui.sidebar.saves");
    }
    if (settingsLink) {
        settingsLink.textContent = setup.t("ui.sidebar.settings");
    }
    if (restartLink) {
        restartLink.textContent = setup.t("ui.sidebar.restart");
    }
    if (setup.Difficulty && typeof setup.Difficulty.localizeSettingsDialog === "function") {
        setup.Difficulty.localizeSettingsDialog();
    }
    if (setup.SceneBackgrounds && typeof setup.SceneBackgrounds.localizeBlurSettingsDialog === "function") {
        setup.SceneBackgrounds.localizeBlurSettingsDialog();
    }
    if (setup.SceneAudio && typeof setup.SceneAudio.localizeSettingsDialog === "function") {
        setup.SceneAudio.localizeSettingsDialog();
    }
    if (setup.BookLibrary && typeof setup.BookLibrary.refreshLanguage === "function") {
        setup.BookLibrary.refreshLanguage();
    }
    if (setup.Achievements && typeof setup.Achievements.refreshLanguage === "function") {
        setup.Achievements.refreshLanguage();
    }
    if (setup.ExpeditionLab && typeof setup.ExpeditionLab.refreshLanguage === "function") {
        setup.ExpeditionLab.refreshLanguage();
    }
};

/* Translate the currently visible markup in place.  Engine.show() is not a
 * rendering-only API: it re-executes <<set>>, <<run>>, random checks, and
 * visit hooks in the active passage.  Changing a UI preference must never
 * change the simulation or create a new SugarCube turn. */
setup.refreshCurrentPassage = function (previousLanguage, force = false) {
    if (typeof document === "undefined" || typeof document.querySelectorAll !== "function") return;
    const elements = Array.from(document.querySelectorAll("[data-soupir-i18n-key]"));
    elements.forEach(element => {
        const key = element.dataset.soupirI18nKey;
        const variables = element.soupirI18nVariables || {};
        if (element.dataset.soupirI18nKind === "wiki") {
            /* Render only the trusted translation template, not its passage.
             * The variable values have already been escaped by tWiki(). */
            if (typeof element.replaceChildren === "function") element.replaceChildren();
            else element.textContent = "";
            new Wikifier(element, setup.tWiki(key, variables));
        } else {
            element.textContent = setup.t(key, variables);
        }
    });
    Array.from(document.querySelectorAll(".language-button")).forEach(button => {
        if (button.classList && typeof button.classList.toggle === "function") {
            button.classList.toggle("selected", button.dataset.soupirLanguage === setup.getLanguageName());
        }
    });
    /* The sidebar is state-derived and may safely be rebuilt directly.
     * Calling its renderer does not repeat the current passage's macros. */
    if (setup.GameUI && typeof setup.GameUI.renderSidebar === "function") {
        Array.from(document.querySelectorAll("[data-soupir-live-sidebar]"))
            .forEach(element => setup.GameUI.renderSidebar(element));
    }
    if (setup.GameUI && typeof setup.GameUI.renderTitleVersion === "function") {
        setup.GameUI.renderTitleVersion();
    }
    Array.from(document.querySelectorAll("[data-soupir-live-location]"))
        .forEach(element => {
            const id = Number(element.dataset.soupirLiveLocation);
            const heading = element.querySelector("h1");
            const description = element.querySelector(".story-text-block > div");
            if (heading && setup.World) heading.textContent = setup.World.locationName(id);
            if (description) description.textContent = setup.t(`location.description.${id}`);
        });
    const close = document.querySelector(".soupir-modal-close");
    if (close) close.setAttribute("aria-label", setup.t("modal.close"));
    setup.refreshDynamicTranslations(previousLanguage, force);
};

setup.setLanguage = function (languageName) {
    if (!Object.prototype.hasOwnProperty.call(setup.languageDefinitions, languageName)) {
        return;
    }

    /* The interface switches only once the new texts are available: at once
     * when they are, otherwise after the pack has loaded. The returned
     * promise resolves after the switch. */
    let done;
    const switched = typeof Promise === "function" ? new Promise(resolve => { done = resolve; }) : null;
    setup.LanguagePacks.whenReady(setup.languageDefinitions[languageName].code, () => {
        const previousLanguage = setup.getLanguage();
        settings.soupirLanguage = languageName;

        if (typeof Setting !== "undefined" && typeof Setting.save === "function") {
            Setting.save();
        }

        setup.applyNativeUiLanguage();
        setup.refreshCurrentPassage(previousLanguage);
        setup.BetaTelemetry?.refreshLanguage?.();
        if (done) done(setup.getLanguage());
    });
    return switched;
};

Macro.add("i18n", {
    handler() {
        const key = this.args[0];
        const variables = this.args[1] || {};

        if (!key) {
            return this.error("A translation key is required.");
        }

        const element = document.createElement("span");
        element.dataset.soupirI18nKey = String(key);
        element.dataset.soupirI18nKind = "wiki";
        element.soupirI18nVariables = variables;
        this.output.appendChild(element);
        new Wikifier(element, setup.tWiki(key, variables));
    }
});

Macro.add("i18nlink", {
    handler() {
        const key = this.args[0];
        const destination = this.args[1];
        const variables = this.args[2] || {};

        if (!key || !destination) {
            return this.error("A translation key and destination passage are required.");
        }

        const link = Wikifier.createInternalLink(
            this.output,
            destination,
            setup.t(key, variables)
        );
        if (link) {
            link.dataset.soupirI18nKey = String(key);
            link.dataset.soupirI18nKind = "link";
            link.soupirI18nVariables = variables;
            /* Capture runs before SugarCube's navigation click handler.
             * A reload renders text but never fires this user-choice effect. */
            link.addEventListener("click", event => {
                if (event.defaultPrevented || (event.button !== undefined && event.button !== 0)
                    || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                if (setup.Admission && typeof setup.Admission.applyQuarantineChoice === "function") {
                    setup.Admission.applyQuarantineChoice(destination);
                }
            }, { capture: true });
        }
    }
});

Macro.add("langbutton", {
    handler() {
        const languageName = this.args[0];
        const label = this.args[1] || languageName;
        const button = document.createElement("button");

        button.type = "button";
        button.className = "language-button";
        button.textContent = label;
        button.dataset.soupirLanguage = languageName;
        button.classList.toggle("selected", setup.getLanguageName() === languageName);
        button.addEventListener("click", () => setup.setLanguage(languageName));
        this.output.appendChild(button);
    }
});

Setting.addList("soupirLanguage", {
    label: "Language / Langue / Idioma / Nyelv",
    list: ["English", "Français", "Español", "Magyar"],
    default: setup.detectBrowserLanguageName(),
    onInit() {
        setup.applyNativeUiLanguage();
        /* The head preloaded another language (first launch after an update,
         * cleared storage): show English fallbacks, then translate in place. */
        const code = setup.getLanguage();
        if (!setup.LanguagePacks.isReady(code)) {
            setup.LanguagePacks.whenReady(code, () => {
                setup.applyNativeUiLanguage();
                setup.refreshCurrentPassage(code, true);
            });
        }
    },
    onChange() {
        const previousLanguage = setup._lastAppliedLanguage;
        setup.LanguagePacks.whenReady(setup.getLanguage(), () => {
            setup.applyNativeUiLanguage();
            setup.refreshCurrentPassage(previousLanguage);
        });
    }
});

$(document).on(":passagestart", function () {
    /* Only current passage and currently-open modal translations matter. */
    setup._liveTranslationCalls = Object.create(null);
});
$(document).on(":passagedisplay", function () {
    setup.applyNativeUiLanguage();
});
