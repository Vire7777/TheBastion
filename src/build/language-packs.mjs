// Per-language packs: French, Spanish and Hungarian text modules are moved out
// of the main bundle into build/assets/i18n/<code>.js, and only the player's
// language is loaded. English stays in the main bundle as the fallback.
//
// A module becomes part of a pack only if running it in a sandbox shows that
// it writes nothing but text tables under a single language key
// (setup.translations.fr, setup.NPC.CONVERSATION_LINES.fr, ...). Any other
// side effect, global or error keeps it in the main bundle. The test suite
// checks that main bundle + pack produces exactly the same tables as the full
// bundle (tests/suites/language-packs.test.mjs).

import vm from "node:vm";

export const PACK_LANGUAGES = Object.freeze(["fr", "es", "hu"]);
const ALL_LANGUAGES = new Set(["en", ...PACK_LANGUAGES]);

/* Runs one module against a recording `setup` and returns what it wrote. */
export function analyseModule(source, priorSources = []) {
    const writes = [];
    let recording = false;
    let error = null;
    // `x.fr = x.fr || {}` assigns a tracked table to itself: keep it as is,
    // or every such line would add one more proxy layer around the table.
    const tracked = new WeakSet();
    const track = (pathParts, target = {}) => {
        const proxy = new Proxy(target, {
        get(object, key) {
            if (typeof key === "symbol" || key in object) return object[key];
            if (key === "then" || key === "toJSON" || key === "constructor") return undefined;
            // Missing namespaces read as empty objects: `x = x || {}` and
            // `Object.assign(setup.translations.fr, ...)` both work.
            const created = track([...pathParts, key]);
            Reflect.set(object, key, created);
            return created;
        },
        set(object, key, value) {
            if (recording) writes.push([...pathParts, key]);
            object[key] = value && typeof value === "object" && !tracked.has(value)
                ? track([...pathParts, key], value) : value;
            return true;
        },
        defineProperty(object, key, descriptor) {
            if (recording) writes.push([...pathParts, key]);
            return Reflect.defineProperty(object, key, descriptor);
        }
        });
        tracked.add(proxy);
        return proxy;
    };
    const context = vm.createContext({ setup: track(["setup"]) });
    try {
        // Earlier texts of the same pack, for modules that read them.
        for (const prior of priorSources) vm.runInContext(prior, context, { timeout: 5000 });
        recording = true;
        vm.runInContext(source, context, { timeout: 5000 });
    } catch (caught) {
        error = caught.message;
    }
    return { writes, error };
}

/* Returns the language of a pure single-language text module, or null. */
export function packLanguageOf(source, priorSources = []) {
    const { writes, error } = analyseModule(source, priorSources);
    if (error || writes.length === 0) return null;
    const languageIndex = parts => parts.findIndex((part, index) => index > 0 && ALL_LANGUAGES.has(part));
    const textWrites = writes.filter(parts => languageIndex(parts) > 0);
    const languages = new Set(textWrites.map(parts => parts[languageIndex(parts)]));
    if (languages.size !== 1) return null;
    const [language] = languages;
    if (!PACK_LANGUAGES.includes(language)) return null;
    // Every other write must only create a namespace that leads to the text.
    const textPaths = textWrites.map(parts => parts.join("."));
    for (const parts of writes) {
        if (languageIndex(parts) > 0) continue;
        const prefix = `${parts.join(".")}.`;
        if (!textPaths.some(textPath => textPath.startsWith(prefix))) return null;
    }
    return language;
}

export function planLanguagePacks(validation) {
    const modulesByLanguage = Object.fromEntries(PACK_LANGUAGES.map(language => [language, []]));
    for (const module of validation.moduleSources) {
        let language = packLanguageOf(module.source);
        // A module that reads texts of its own language (for instance to
        // derive variants) is retried after the earlier modules of that pack.
        // Only files named for one language (…-fr.js, …-fr-variants.js) qualify.
        const named = (module.path.match(/-(fr|es|hu)(?=[-.])/) || [])[1];
        if (!language && named) {
            language = packLanguageOf(module.source,
                modulesByLanguage[named].map(prior => prior.source)) === named ? named : null;
        }
        if (language) modulesByLanguage[language].push(module);
    }
    const excludedPaths = new Set(Object.values(modulesByLanguage).flat().map(module => module.path));
    return { languages: [...PACK_LANGUAGES], modulesByLanguage, excludedPaths };
}

/* The pack registers itself; the game applies it (setup.LanguagePacks). */
export function createLanguagePack(validation, split, language) {
    const modules = split.modulesByLanguage[language];
    const body = modules.map(module => [
        `/* ===== BEGIN MODULE: ${module.id} (${module.path}) ===== */`,
        module.source.trimEnd(),
        `/* ===== END MODULE: ${module.id} ===== */`
    ].join("\n")).join("\n\n");
    return [
        "/*!",
        ` * SOUPIR: The Bastion - language pack "${language}" (generated, do not edit).`,
        ` * Game version: ${validation.gameVersion}. Modules: ${modules.length}.`,
        " */",
        "(window.SoupirLanguagePacks = window.SoupirLanguagePacks || {})[" + JSON.stringify(language) + "] = {",
        `    version: ${JSON.stringify(validation.gameVersion)},`,
        `    build: ${JSON.stringify(validation.buildId)},`,
        "    apply: function (setup) {",
        "\"use strict\";",
        body,
        "    }",
        "};",
        ""
    ].join("\n");
}

/* Appended to <head> by Tweego. It runs after SugarCube's libraries are
 * parsed but before SugarCube starts, so document.write() loads the pack
 * synchronously. The language comes from the plain mirror key written by the
 * game (setup.LanguagePacks.STORAGE_KEY), else from the browser, exactly like
 * setup.detectBrowserLanguageName(). */
export function createHeadPreloader(validation, split) {
    const packs = JSON.stringify(split.languages);
    // The build id also keeps a browser from reusing the pack of an older build.
    const version = `${encodeURIComponent(validation.gameVersion)}-${validation.buildId}`;
    return `<script id="soupir-language-preload">
(function () {
    var packs = ${packs};
    var code = null;
    try { code = window.localStorage.getItem("soupir-the-bastion.language"); } catch (error) { code = null; }
    if (!code) {
        var candidates = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
        for (var index = 0; index < candidates.length && !code; index += 1) {
            var candidate = String(candidates[index] || "").split(/[-_]/)[0].toLowerCase();
            if (candidate === "en" || packs.indexOf(candidate) >= 0) code = candidate;
        }
    }
    if (packs.indexOf(code) < 0) return;
    window.SoupirLanguagePreload = code;
    document.write('<script src="assets/i18n/' + code + '.js?v=${version}"><\\/script>');
}());
</script>
`;
}
