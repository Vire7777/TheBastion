/* Per-language packs (src/build/language-packs.mjs).
 * The full bundle used by every other test is the reference: the main bundle
 * plus one pack must give exactly the same text tables, and the main bundle
 * alone must start without error and keep every English text. */
import { createBundle, computeBuildId } from "../../build/javascript-tools.mjs";
import { planLanguagePacks, createLanguagePack, createHeadPreloader, packLanguageOf } from "../../build/language-packs.mjs";
import { createRuntime } from "../runtime-fixture.mjs";
import vm from "node:vm";

const TABLES = [
    ["translations"],
    ["NPC", "CONVERSATION_LINES"],
    ["SocialActions", "LINES"],
    ["InfirmaryAdmission", "copy"],
    ["Housing", "copy"]
];

/* Same content; the order of keys may differ, since a pack's keys are added
 * after the main bundle's instead of between them. */
function sortedCopy(value) {
    if (Array.isArray(value)) return value.map(sortedCopy);
    if (!value || typeof value !== "object") return value;
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortedCopy(value[key])]));
}

function tableSnapshot(setup, language) {
    return JSON.stringify(TABLES.map(parts => {
        const table = parts.reduce((value, part) => (value ? value[part] : undefined), setup);
        return table ? sortedCopy(table[language]) : undefined;
    }));
}

export function registerLanguagePacksTests(h) {
    const { testAt, assert, validation, setup: fullSetup } = h;
    const split = planLanguagePacks(validation);
    const mainBundle = createBundle(validation, { developerTools: true, split });

    testAt(3000.01, "language packs: French, Spanish and Hungarian texts leave the main bundle", () => {
        for (const language of ["fr", "es", "hu"]) {
            assert(split.modulesByLanguage[language].length >= 50, `${language}: ${split.modulesByLanguage[language].length} modules`);
            for (const module of split.modulesByLanguage[language]) {
                assert(!module.path.includes("/01-i18n-en.js"), module.path);
            }
        }
        const full = createBundle(validation, { developerTools: true });
        assert(Buffer.byteLength(mainBundle) < Buffer.byteLength(full) * 0.7, "main bundle should be at least 30% smaller");
    });

    testAt(3000.02, "language packs: only pure single-language text modules are moved", () => {
        assert.equal(packLanguageOf('setup.translations.fr = setup.translations.fr || {};\nObject.assign(setup.translations.fr, { "a": "b" });'), "fr");
        assert.equal(packLanguageOf('Object.assign(setup.translations.en, { "a": "b" });'), null, "English stays in the main bundle");
        assert.equal(packLanguageOf('Object.assign(setup.translations.fr, { "a": "b" });\nObject.assign(setup.translations.es, { "a": "c" });'), null, "two languages");
        assert.equal(packLanguageOf('Object.assign(setup.translations.fr, { "a": "b" });\nsetup.Rules = { x: 1 };'), null, "other side effect");
        assert.equal(packLanguageOf('Object.assign(setup.translations.fr, { "a": setup.Rules.label() });'), null, "reads code");
        assert.equal(packLanguageOf('Macro.add("x", {});'), null, "uses a global");
    });

    testAt(3000.03, "language packs: main bundle alone starts and keeps every English text", () => {
        const runtime = createRuntime(mainBundle);
        assert.deepEqual(Array.from(runtime.setup.LANGUAGE_PACKS), ["fr", "es", "hu"]);
        assert.equal(tableSnapshot(runtime.setup, "en"), tableSnapshot(fullSetup, "en"));
        for (const language of ["fr", "es", "hu"]) assert.equal(runtime.setup.LanguagePacks.isReady(language), false);
    });

    for (const [order, language] of [[3000.04, "fr"], [3000.05, "es"], [3000.06, "hu"]]) {
        testAt(order, `language packs: main bundle + ${language} pack equals the full bundle`, () => {
            const runtime = createRuntime(mainBundle);
            new vm.Script(createLanguagePack(validation, split, language)).runInContext(runtime.context);
            assert.equal(runtime.setup.LanguagePacks.apply(language), true);
            assert.equal(runtime.setup.LanguagePacks.isReady(language), true);
            assert.equal(tableSnapshot(runtime.setup, language), tableSnapshot(fullSetup, language));
            assert.equal(tableSnapshot(runtime.setup, "en"), tableSnapshot(fullSetup, "en"));
        });
    }

    testAt(3000.07, "language packs: a pack from another game version is refused", () => {
        const runtime = createRuntime(mainBundle);
        const pack = createLanguagePack(validation, split, "hu").replace(
            `version: ${JSON.stringify(validation.gameVersion)}`, 'version: "0.0.1"');
        new vm.Script(pack).runInContext(runtime.context);
        const warn = console.warn;
        console.warn = () => {};
        try {
            assert.equal(runtime.setup.LanguagePacks.apply("hu"), false);
        } finally {
            console.warn = warn;
        }
        assert.equal(runtime.setup.LanguagePacks.isReady("hu"), false);
    });

    testAt(3000.071, "language packs: a pack from another build of the same version is applied but reported", () => {
        const load = pack => {
            const runtime = createRuntime(mainBundle);
            new vm.Script(pack).runInContext(runtime.context);
            const warn = console.warn;
            console.warn = () => {};
            try { runtime.setup.LanguagePacks.apply("fr"); } finally { console.warn = warn; }
            return runtime.setup.LanguagePacks;
        };
        const pack = createLanguagePack(validation, split, "fr");
        const line = `    build: ${JSON.stringify(validation.buildId)},`;
        assert(pack.includes(line), "the pack carries the build id");
        assert(mainBundle.includes(`setup.BUILD_ID = ${JSON.stringify(validation.buildId)};`));
        assert.equal(load(pack).mismatched.has("fr"), false);
        for (const other of ['    build: "000000000000",', ""]) {
            const packs = load(pack.replace(line, other));
            assert.equal(packs.isReady("fr"), true);
            assert.equal(packs.mismatched.has("fr"), true);
        }
    });

    testAt(3000.072, "language packs: any source change gives another build id", () => {
        const modules = [{ path: "a.js", source: "one" }];
        const id = computeBuildId("0.4.1", modules);
        assert.equal(computeBuildId("0.4.1", [{ path: "a.js", source: "one" }]), id);
        assert.notEqual(computeBuildId("0.4.1", [{ path: "a.js", source: "two" }]), id);
        assert(createHeadPreloader(validation, split).includes(`-${validation.buildId}"`));
    });

    testAt(3000.08, "language packs: the head preloader asks for the right file", () => {
        const head = createHeadPreloader(validation, split);
        assert(head.includes("soupir-the-bastion.language"));
        assert(head.includes(`assets/i18n/' + code + '.js?v=${encodeURIComponent(validation.gameVersion)}`));
        assert.equal(fullSetup.LanguagePacks.STORAGE_KEY, "soupir-the-bastion.language");
        // In the full bundle every language is ready at once.
        for (const language of ["en", "fr", "es", "hu"]) assert.equal(fullSetup.LanguagePacks.isReady(language), true);
        let called = false;
        fullSetup.LanguagePacks.whenReady("hu", () => { called = true; });
        assert.equal(called, true, "callbacks run synchronously when nothing needs loading");
    });
}
