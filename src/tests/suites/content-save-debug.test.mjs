import os from "node:os";
import { assembleRuntimeAssets } from "../../build/asset-tools.mjs";

export function registerContentSaveDebugTests(h) {
    const {
        testAt, assert, fs, path, SRC, JAVASCRIPT, PASSAGES, STYLES,
        validation, bundle, runtime, setup, State, context, baseVariables, reset,
        resetExpeditionWorld, setAbsoluteMinute, flattenDom, passageIndex,
        walk, sourceText, summarizeSimulationResults, validateSimulationResult,
        GAME_VERSION, findDuplicateTranslationKeys, validateDynamicTranslationFamilies,
        loadAssetManifest, validateAssetManifestAgainstSources
    } = h;
    // Reference dictionaries must be immutable across tests. Some gameplay suites
    // temporarily replace live translations to simulate missing or malicious keys.
    const referenceTranslations = Object.fromEntries(["en", "fr", "es", "hu"].map(lang => [lang, { ...setup.translations[lang] }]));

    testAt(30.01, "literal translation calls supply their required placeholders", () => {
        for (const file of walk(JAVASCRIPT, ".js")) {
            const source = fs.readFileSync(file, "utf8");
            for (const match of source.matchAll(/setup\.t\("([^"\n]+)"\s*\)/g)) {
                for (const language of ["en", "fr", "es", "hu"]) {
                    const text = setup.translations[language][match[1]] || "";
                    const missing = [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).filter(name => name !== "bastionName");
                    assert.equal(missing.length, 0, `${file}: ${match[1]} missing ${missing.join(", ")}`);
                }
            }
        }
    });
    testAt(28, "item identifiers are unique and every market reads the registry", () => {
        const errors = setup.Items.validate();
        assert.deepEqual(Array.from(errors), []);
        const ids = setup.Items.ids();
        assert.equal(ids.length, new Set(ids).size);
        for (const market of ["central", "expeditionRelics", "warehouseRequisitions", "workshopOrders", "myceliumContraband"]) {
            for (const item of setup.Items.marketCatalog(market)) assert(setup.Items.has(item.itemId || item.id));
        }
    });
    testAt(29, "all translation dictionaries expose the same keys", () => {
        const languages = ["en", "fr", "es", "hu"];
        const dictionaries = languages.map(language => referenceTranslations[language]);
        const reference = Object.keys(dictionaries[0]).sort();
        for (let index = 1; index < dictionaries.length; index += 1) {
            assert.deepEqual(Object.keys(dictionaries[index]).sort(), reference, `Translation mismatch for ${languages[index]}`);
        }
        assert(reference.length > 4000);
        const literalKeys = new Set();
        const sources = sourceText(JAVASCRIPT, ".js") + "\n" + sourceText(PASSAGES, ".twee");
        const translationCall = /setup\.t\(\s*["']([^"']+)["']/g;
        let match;
        while ((match = translationCall.exec(sources))) {
            const afterKey = sources.slice(match.index + match[0].length);
            if (/^\s*\+/.test(afterKey)) continue; // dynamic prefix, e.g. "insect078." + key
            literalKeys.add(match[1]);
        }
        for (const key of literalKeys) {
            for (let index = 0; index < dictionaries.length; index += 1) {
                assert(Object.prototype.hasOwnProperty.call(dictionaries[index], key), `Missing literal translation ${key} in ${languages[index]}`);
            }
        }
        for (const item of setup.Items.all()) {
            for (let index = 0; index < dictionaries.length; index += 1) {
                assert(Object.prototype.hasOwnProperty.call(dictionaries[index], item.nameKey), `Missing item translation ${item.nameKey} in ${languages[index]}`);
            }
        }
    });
    testAt(29.2, "translation source rejects duplicate keys before Object.assign can overwrite them", () => {
        assert.deepEqual(findDuplicateTranslationKeys(validation.moduleSources), []);
        assert.equal(validation.i18nReport.duplicateTranslationKeys, 0);
    });
    testAt(29.4, "dynamic translation families resolve consistently in all four languages", () => {
        const report = validateDynamicTranslationFamilies(validation.moduleSources, referenceTranslations);
        assert(report.familyCount > 200, `Expected broad dynamic-family coverage, got ${report.familyCount}`);
        assert.deepEqual(report.errors, []);
    });
    testAt(29.5, "district reputation bands have player-facing translations", () => {
        const languages = ["en", "fr", "es", "hu"];
        const bands = ["trusted", "accepted", "known", "unknown", "unwelcome", "despised"];
        const families = [
            "central.reputation", "workshops.reputation", "insect.reputation", "mycelium.reputation",
            "warehouses.reputation", "restaurant.reputation", "lower.reputation", "upper.reputation",
            "council.reputation", "assembly.reputation", "infirmary.district.reputation"
        ];
        for (const family of families) {
            for (const band of bands) {
                const key = `${family}.${band}`;
                for (const language of languages) {
                    assert(Object.prototype.hasOwnProperty.call(referenceTranslations[language], key), `Missing reputation translation ${language}:${key}`);
                    assert(!/^\[.+\]$/.test(String(referenceTranslations[language][key] || "")), `Unresolved reputation translation ${language}:${key}`);
                }
            }
        }
    });
    testAt(29.6, "asset manifest covers every runtime asset reference", () => {
        const report = validateAssetManifestAgainstSources(SRC, loadAssetManifest());
        assert.equal(report.declared, loadAssetManifest().assets.length);
        // The validator rejects all undeclared references and unreferenced REQUIRED assets.
        // Optional archived artwork need not appear in current runtime code.
        assert(report.referenced >= loadAssetManifest().assets.filter(asset => asset.required).length);
        assert(report.referenced <= report.declared);
    });
    testAt(29.65, "every required runtime image and the favicon ship inside the source archive", () => {
        const assets = loadAssetManifest().assets.filter(asset => asset.required);
        assert(assets.length >= 38); // All original images and 9 approved real recordings are bundled
        for (const asset of assets) {
            const localFile = path.join(SRC, "assets", asset.path);
            assert(fs.existsSync(localFile), `Missing self-contained source asset: ${asset.path}`);
            assert(fs.statSync(localFile).size > 0, `Empty source asset: ${asset.path}`);
        }
        assert(fs.existsSync(path.join(SRC, "favicon.ico")));
        const buildScript = fs.readFileSync(path.join(SRC, "build/build-story.mjs"), "utf8");
        assert(buildScript.includes('assets: process.env.BASTION_ASSETS_DIR || path.join(SRC, "assets")'));
    });
    testAt(29.66, "full-story build supplements a legacy assets folder with bundled audio", () => {
        const base = fs.mkdtempSync(path.join(os.tmpdir(), "bastion-asset-merge-"));
        const bundled = path.join(base, "src", "assets");
        const legacy = path.join(base, "legacy", "assets");
        const destination = path.join(base, "build", "assets");
        const manifest = { manifestVersion: 1, assetRoot: "assets", assets: [
            { path: "audio/bourdon.ogg", required: true },
            { path: "backgrounds/square.webp", required: true }
        ] };
        try {
            fs.mkdirSync(path.join(bundled, "audio"), { recursive: true });
            fs.mkdirSync(path.join(bundled, "backgrounds"), { recursive: true });
            fs.mkdirSync(path.join(legacy, "backgrounds"), { recursive: true });
            fs.mkdirSync(path.join(legacy, "audio"), { recursive: true });
            fs.mkdirSync(path.dirname(destination), { recursive: true });
            fs.writeFileSync(path.join(bundled, "audio", "bourdon.ogg"), "bundled sound");
            fs.writeFileSync(path.join(bundled, "backgrounds", "square.webp"), "bundled picture");
            fs.writeFileSync(path.join(legacy, "backgrounds", "square.webp"), "custom picture");
            fs.writeFileSync(path.join(legacy, "audio", "bourdon.ogg"), "outdated local copy");
            fs.writeFileSync(path.join(legacy, "audio", "district-market.ogg"), "rejected fake sound");
            fs.writeFileSync(path.join(legacy, "audio", "music-intro.ogg"), "rejected fake music");
            fs.writeFileSync(path.join(legacy, "audio", "music-intervention.ogg"), "retired oversized score");
            fs.writeFileSync(path.join(legacy, "audio", "music-decoherence.ogg"), "retired oversized score");
            fs.writeFileSync(path.join(legacy, "audio", "music-balefire.ogg"), "retired oversized score");
            const result = assembleRuntimeAssets(bundled, legacy, destination, manifest);
            assert.equal(result.present, 2);
            assert.equal(fs.readFileSync(path.join(destination, "audio", "bourdon.ogg"), "utf8"), "bundled sound");
            assert.equal(fs.readFileSync(path.join(destination, "backgrounds", "square.webp"), "utf8"), "custom picture");
            assert(!fs.existsSync(path.join(destination, "audio", "district-market.ogg")), "No rejected audio may leak from old assets");
            assert(!fs.existsSync(path.join(destination, "audio", "music-intro.ogg")), "No rejected music may leak from old assets");
            for (const name of ["music-intervention.ogg", "music-decoherence.ogg", "music-balefire.ogg"]) {
                assert(!fs.existsSync(path.join(destination, "audio", name)), `Retired oversized track must not leak: ${name}`);
            }
            assert.equal(fs.readFileSync(path.join(bundled, "backgrounds", "square.webp"), "utf8"), "bundled picture");
            // The override can be identical to the current build/assets without deleting input prematurely.
            const second = assembleRuntimeAssets(bundled, destination, destination, manifest);
            assert.equal(second.present, 2);
            assert.equal(fs.readFileSync(path.join(destination, "audio", "bourdon.ogg"), "utf8"), "bundled sound");
            assert.equal(fs.readFileSync(path.join(destination, "backgrounds", "square.webp"), "utf8"), "custom picture");
        } finally {
            fs.rmSync(base, { recursive: true, force: true });
        }
    });

    testAt(29.7, "special room backgrounds map only to their intended passages", () => {
        assert.equal(setup.SceneBackgrounds.venues.BarracksTrainingRoom, "assets/backgrounds/barracks-training-room.webp");
        assert.equal(setup.SceneBackgrounds.venues.CouncilLibrary, "assets/backgrounds/council-library.webp");
        assert.equal(setup.SceneBackgrounds.venues.CouncilInvestigationsOffice, "assets/backgrounds/council-investigations-office.webp");
        assert.equal(setup.SceneBackgrounds.venues.AssemblyRootCell, "assets/backgrounds/assembly-root-cell.webp");
        assert(!Object.values(setup.SceneBackgrounds.venues).includes("assets/backgrounds/infirmary-ward.webp"));
        assert(!Object.values(setup.SceneBackgrounds.venues).includes("assets/backgrounds/barracks-dormitory.webp"));
    });
    testAt(29.8, "canon registry distinguishes source status and enforces preferred terminology", () => {
        assert(setup.Canon);
        assert(setup.Canon.terms().length >= 9);
        assert(setup.Canon.entries().length >= 14);
        assert.equal(setup.Canon.term("bourdon", "fr"), "Bourdon");
        assert.equal(setup.Canon.term("bourdon", "es"), "Zumbido");
        assert.equal(setup.Canon.term("whiteDeath", "fr"), "Mort Blanche");
        assert.equal(setup.Canon.entry("world.verrier").status, "novelCanon");
        assert.match(setup.Canon.entry("world.verrier").summary, /hybrid plant\/animal\/fungus/i);
        assert.match(setup.Canon.entry("world.ignifere").summary, /not fungi/i);
        assert.equal(setup.Canon.entry("religion.patientRoot").status, "gameOriginal");
        assert.throws(() => setup.Canon.registerTerm({ id: "bourdon", labels: { en: "x", fr: "x", es: "x", hu: "x" } }), /Duplicate canon term/);
        for (const term of setup.Canon.terms()) {
            for (const [language, aliases] of Object.entries(term.forbiddenAliases || {})) {
                const values = Object.values(referenceTranslations[language] || {}).filter(value => typeof value === "string");
                for (const alias of aliases) {
                    const hits = values.filter(value => value.includes(alias));
                    assert.deepEqual(hits, [], `Forbidden ${language} canon alias ${alias} remains in player-facing translations`);
                }
            }
        }
        const whiteDeath = setup.Canon.entry("world.whiteDeath");
        for (const key of whiteDeath.translationKeys) assert(Object.prototype.hasOwnProperty.call(referenceTranslations.en, key));
        for (const key of whiteDeath.falseTranslationKeys) assert(Object.prototype.hasOwnProperty.call(referenceTranslations.en, key));

        const canonicalTermMatchers = [
            { source: /\bHum\b/, localized: { fr: /\bBourdon\b/i, es: /\bZumbido\b/i, hu: /Zúgás/i } },
            { source: /\bWhite Death\b/i, localized: { fr: /Mort Blanche/i, es: /Muerte Blanca/i, hu: /Fehér Halál/i } },
            { source: /\bRondes?\b/, localized: { fr: /\bRondes?\b/, es: /\bRondes?\b/, hu: /Rond(?:e|é)/i } },
            { source: /\bCrocheuses?\b/, localized: { fr: /\bCrocheuses?\b/, es: /\bCrocheuses?\b/, hu: /Crocheuse/i } },
            { source: /\bBurners?\b/, localized: { fr: /Brûleur/i, es: /Quemador/i, hu: /Égető/i } },
            { source: /\bVerriers?\b/, localized: { fr: /Verrier/i, es: /Verrier/i, hu: /Verrier/i } },
            { source: /\bIgnifères?\b/i, localized: { fr: /Ignifère/i, es: /Ignífer/i, hu: /Ignifère/i } },
            { source: /\bmycelium[- ]water\b/i, localized: { fr: /eau de mycélium/i, es: /agua de micelio/i, hu: /micéliumv(?:í|i)z/i } },
            { source: /Mange-Douce/i, localized: { fr: /Mange-Douce/i, es: /Mange-Douce/i, hu: /Mange-Douce/i } }
        ];
        for (const [key, english] of Object.entries(referenceTranslations.en)) {
            if (typeof english !== "string") continue;
            for (const rule of canonicalTermMatchers) {
                if (!rule.source.test(english)) continue;
                for (const language of ["fr", "es", "hu"]) {
                    const localized = referenceTranslations[language][key];
                    assert(typeof localized === "string" && rule.localized[language].test(localized), `Canon term from en:${key} is missing or mistranslated in ${language}`);
                }
            }
        }
    });
    testAt(30, "translation placeholders are consistent across languages", () => {
        const languages = ["en", "fr", "es", "hu"];
        const allowedExtras = {
            "npc.description.unknown:fr": new Set(["article"])
        };
        const placeholders = value => new Set(Array.from(String(value || "").matchAll(/\{([A-Za-z0-9_]+)\}/g), match => match[1]));
        for (const key of Object.keys(referenceTranslations.en)) {
            const reference = placeholders(referenceTranslations.en[key]);
            for (const language of languages.slice(1)) {
                const actual = placeholders(referenceTranslations[language][key]);
                const extras = allowedExtras[`${key}:${language}`] || new Set();
                for (const name of reference) {
                    assert(actual.has(name), `Missing placeholder {${name}} in ${language}:${key}`);
                }
                for (const name of actual) {
                    assert(reference.has(name) || extras.has(name), `Unexpected placeholder {${name}} in ${language}:${key}`);
                }
            }
        }
    });
    testAt(30.2, "localized prose preserves authored distinctions instead of collapsing into generic placeholders", () => {
        const reference = referenceTranslations.en;
        for (const language of ["fr", "es", "hu"]) {
            const groups = new Map();
            for (const [key, value] of Object.entries(referenceTranslations[language] || {})) {
                if (typeof value !== "string" || value.length < 35) continue;
                if (!groups.has(value)) groups.set(value, []);
                groups.get(value).push(key);
            }
            const collapsed = [];
            for (const [value, keys] of groups.entries()) {
                if (keys.length < 4) continue;
                const distinctReference = new Set(keys.map(key => reference[key]).filter(entry => typeof entry === "string"));
                if (distinctReference.size >= 3) collapsed.push(`${keys.join(", ")} => ${value}`);
            }
            assert.deepEqual(collapsed, [], `${language} collapses distinct authored prose into generic repeated copy`);
        }
        const forbiddenTemplates = {
            es: [/Seguir la opción\s+["“]/i],
            hu: [/lehetőség követése/i]
        };
        for (const [language, patterns] of Object.entries(forbiddenTemplates)) {
            const hits = Object.entries(referenceTranslations[language] || {}).filter(([, value]) =>
                typeof value === "string" && patterns.some(pattern => pattern.test(value))
            );
            assert.deepEqual(hits, [], `${language} exposes internal investigation option identifiers`);
        }
    });
    testAt(30.4, "long localized prose is not silently abridged", () => {
        const reference = referenceTranslations.en;
        for (const language of ["fr", "es", "hu"]) {
            const abridged = [];
            for (const [key, english] of Object.entries(reference)) {
                if (typeof english !== "string" || english.length < 80) continue;
                const localized = referenceTranslations[language][key];
                if (typeof localized !== "string") continue;
                const ratio = localized.length / english.length;
                if (ratio < 0.75) abridged.push(`${key}:${ratio.toFixed(2)}`);
            }
            assert.deepEqual(abridged, [], `${language} contains authored passages of at least 80 English characters shortened below 75% of the English source; review fidelity instead of summarizing the prose`);
        }
    });

    testAt(30.6, "localized action durations preserve the authored timing", () => {
        const duration = /\((\d+) h (\d+) min\)/;
        for (const [key, english] of Object.entries(setup.translations.en)) {
            if (typeof english !== "string") continue;
            const match = english.match(duration);
            if (!match) continue;
            const [, hours, minutes] = match;
            for (const language of ["fr", "es", "hu"]) {
                const localized = String(setup.translations[language][key] || "");
                assert(localized.includes(hours), `Missing hour value ${hours} in ${language}:${key}`);
                assert(localized.includes(minutes), `Missing minute value ${minutes} in ${language}:${key}`);
            }
        }
    });

    testAt(31, "passages are unique and static destinations exist", () => {
        const { passages, links } = passageIndex();
        assert.equal(passages.size, 85); /* Includes the boss's separate residence, added in v0.3.5. */
        const missing = links.filter(target => target && !passages.has(target));
        assert.deepEqual([...new Set(missing)].sort(), []);
    });
    testAt(32, "personal record lists every skill while career panels never expose mentor sections", () => {
        const worldUi = fs.readFileSync(path.join(JAVASCRIPT, "40-world", "10-world-system.js"), "utf8");
        const careerUi = fs.readFileSync(path.join(JAVASCRIPT, "40-world", "25-careers-registry.js"), "utf8");
        assert(!worldUi.includes(".filter(entry => entry.value > 0)"), "zero-level skills must remain visible in the personal record");
        assert(worldUi.includes("dossier.skillMentor"));
        assert(worldUi.includes("dossier.mentorUnknown"));
        const renderStart = careerUi.indexOf("setup.Careers.renderLearningBenefits");
        const renderEnd = careerUi.indexOf("setup.Careers.renderBenefits", renderStart);
        const renderSource = careerUi.slice(renderStart, renderEnd);
        assert(!renderSource.includes("career.learning.mentor.title"), "career learning panels must never contain a mentor section");
        assert(!renderSource.includes("takeCareerLesson"), "career learning panels must not expose mentor lesson buttons");
        assert(!careerUi.includes("mentors:"), "career profiles must not own mentor definitions; the hidden mentor registry is the single source of truth");
        assert(!careerUi.includes("currentMentorStatus"), "legacy career-specific mentor status code must stay removed");
    });
    testAt(33, "the project uses one version source and the fresh v3 save namespace", () => {
        assert.equal(setup.GAME_VERSION, GAME_VERSION);
        const versionData = JSON.parse(fs.readFileSync(path.join(SRC, "version.json"), "utf8"));
        assert.equal(versionData.gameVersion, GAME_VERSION);
        // Comments and changelog markers may legitimately mention this version.
        // Reject an executable duplicate declaration, not any matching text.
        const currentLiteralHits = walk(SRC).filter(file =>
            file !== path.join(SRC, "version.json")
            && !file.startsWith(path.join(SRC, "tests") + path.sep)
            && /\.(?:js|mjs|twee|css|json)$/.test(file)
        ).filter(file => {
            const text = fs.readFileSync(file, "utf8")
                .replace(/\/\*[\s\S]*?\*\//g, "")
                .replace(/(^|\n)\s*\/\/[^\n]*/g, "$1");
            return new RegExp(`\\b(?:setup\\.)?GAME_VERSION\\s*=\\s*[\\"']${GAME_VERSION}|\\bgameVersion\\s*:\\s*[\\"']${GAME_VERSION}`).test(text);
        });
        assert.deepEqual(currentLiteralHits, [], "Only src/version.json may declare the current game version");
        assert.equal(setup.SAVE_FORMAT.version, 3);
        assert.equal(context.Config.saves.id, "soupir-the-bastion-save-v3");
        assert.equal(context.Config.saves.version, 3);
    });
    testAt(33.2, "sidebar keeps the game version and Bastion name directly below the title", () => {
        const sidebarCss = fs.readFileSync(path.join(STYLES, "30-interface", "10-game-status.css"), "utf8");
        const versionRule = sidebarCss.match(/\.sidebar-game-version\s*\{([\s\S]*?)\}/);
        const bastionRule = sidebarCss.match(/\.sidebar-bastion-name\s*\{([\s\S]*?)\}/);
        assert(versionRule && /order\s*:\s*1\s*;/.test(versionRule[1]), "game version must stay in the title flex group");
        assert(bastionRule && /order\s*:\s*1\s*;/.test(bastionRule[1]), "Bastion name must stay in the title flex group");
        const worldUi = fs.readFileSync(path.join(JAVASCRIPT, "40-world", "10-world-system.js"), "utf8");
        assert(worldUi.includes('title.insertAdjacentElement("afterend", version)'), "game version must be inserted immediately after the title");
        assert(worldUi.includes('version.insertAdjacentElement("afterend", bastionName)'), "Bastion name must follow the game version");
    });

    testAt(34, "global difficulty defaults to medium and consistently orders player-facing outcomes", () => {
        // v0.3.93: Medium is the default; careers are balanced on it.
        assert.equal(runtime.settingValues.get("soupirDifficulty"), "medium");
        assert.equal(context.settings.soupirDifficulty, "medium");

        const evaluate = id => {
            context.settings.soupirDifficulty = id;
            return {
                player: setup.Difficulty.playerChance(50),
                availability: setup.Difficulty.availabilityChance(50),
                adverse: setup.Difficulty.adverseChance(40),
                goodWeight: setup.Difficulty.eventWeightMultiplier("good"),
                badWeight: setup.Difficulty.eventWeightMultiplier("bad"),
                roll: setup.Difficulty.rollModifier(),
                score: setup.Difficulty.scoreModifier()
            };
        };
        const easy = evaluate("easy");
        const medium = evaluate("medium");
        const hard = evaluate("hard");
        const impossible = evaluate("impossible");

        assert(easy.player > medium.player && medium.player > hard.player && hard.player > impossible.player);
        assert(easy.availability > medium.availability && medium.availability > hard.availability && hard.availability > impossible.availability);
        assert(easy.adverse < medium.adverse && medium.adverse < hard.adverse && hard.adverse < impossible.adverse);
        assert(easy.goodWeight > medium.goodWeight && medium.goodWeight > hard.goodWeight && hard.goodWeight > impossible.goodWeight);
        assert(easy.badWeight < medium.badWeight && medium.badWeight < hard.badWeight && hard.badWeight < impossible.badWeight);
        assert(easy.roll > medium.roll && medium.roll > hard.roll && hard.roll > impossible.roll);
        assert(easy.score > medium.score && medium.score > hard.score && hard.score > impossible.score);
        assert.deepEqual(hard, { player: 50, availability: 50, adverse: 40, goodWeight: 1, badWeight: 1, roll: 0, score: 0 });

        context.settings.soupirDifficulty = "hard";
    });
    testAt(35, "debug mode is disabled by default and preserves an explained history across actions", () => {
        assert.equal(runtime.settingValues.get("soupirDebug"), false);
        assert.equal(context.settings.soupirDebug, false);

        context.settings.soupirDebug = true;
        setup.Debug._history = [];
        setup.Debug.beginAction("Parler à Zara");
        setup.Debug.recordCheck({
            label: "Demander son nom",
            roll: 73,
            target: 52,
            score: 1.5,
            comparison: "lte",
            success: false,
            outcome: "failure",
            components: { skills: 6, difficulty: -4 }
        });
        assert.equal(setup.Debug._actionLabel, "Parler à Zara");
        assert.equal(setup.Debug._history.length, 1);
        assert.equal(setup.Debug._history[0].roll, 73);
        assert.equal(setup.Debug._history[0].target, 52);
        assert.equal(setup.Debug._history[0].success, false);
        assert.match(setup.Debug.explanationFor(setup.Debug._history[0]), /roll|jet|tirada|dobás/i);

        const before = setup.Debug._history.length;
        setup.Debug.withRawSuppressed(() => setup.RNG.int(1, 100, "debug-test"));
        assert.equal(setup.Debug._history.length, before, "Structured checks must not be duplicated by their raw RNG draw");

        setup.Debug.beginAction("Observer la place");
        setup.RNG.chance(100, "debug-chance-test");
        assert.equal(setup.Debug._history.length, before + 1, "A new action must append instead of clearing the console");
        assert.equal(setup.Debug._history.at(-1).success, true);
        assert.equal(setup.Debug._history.at(-1).target, 100);
        assert.equal(setup.Debug.groupHistory().length, 2);

        const sidebar = context.document.createElement("div");
        setup.Debug.renderSidebar(sidebar);
        assert.equal(sidebar.children.length, 1);
        assert.equal(sidebar.children[0].children[0].textContent, setup.Debug.copy().menuButton);
        assert.equal(sidebar.children[0].className, "sidebar-debug-menu");
        context.settings.soupirDebug = false;
    });
    testAt(36, "debug console hides anonymous technical rolls and explains named gameplay rolls", () => {
        context.settings.soupirDebug = true;
        setup.Debug._history = [];
        setup.Debug.beginAction("Entrer dans la manufacture d’insectes");

        setup.RNG.int(1, 4, "utils-random-int");
        assert.equal(setup.Debug._history.length, 0, "Anonymous helper draws must not pollute the console");

        setup.RNG.int(0, 2, "workshops-job-discovery-selection");
        assert.equal(setup.Debug._history.length, 1);
        assert.equal(setup.Debug._history[0].channel, "workshops-job-discovery-selection");
        assert.notEqual(setup.Debug.explanationFor(setup.Debug._history[0]), setup.Debug.copy().rawSmallExplanation);
        assert.match(setup.Debug.explanationFor(setup.Debug._history[0]), /job|travail|trabajo|munka/i);

        context.settings.soupirDebug = false;
    });
    testAt(37, "difficulty options are localized and retain stable internal values", () => {
        const originalQuery = context.document.querySelector;
        const originalLanguage = context.settings.soupirLanguage;
        /* SugarCube 2.30 uses numeric option values and a lowercase slug. */
        const options = ["0", "1", "2", "3"].map(value => ({ value, textContent: value }));
        const select = { id: "setting-control-soupirdifficulty", options };
        const label = { textContent: "" };
        const description = { textContent: "" };
        context.document.querySelector = selector => ({
            "#setting-control-soupirdifficulty": select,
            'label[for="setting-control-soupirdifficulty"]': label,
            "#setting-desc-soupirdifficulty": description
        })[selector] || null;
        try {
            context.settings.soupirLanguage = "Français";
            setup.Difficulty.localizeSettingsDialog();
            assert.deepEqual(options.map(option => option.value), ["0", "1", "2", "3"]);
            assert.deepEqual(options.map(option => option.textContent), ["Facile", "Moyen", "Difficile", "Impossible"]);
            assert.equal(label.textContent, "Difficulté");
            assert.equal(description.textContent, setup.Difficulty.COPY.fr.description);
        } finally {
            context.settings.soupirLanguage = originalLanguage;
            context.document.querySelector = originalQuery;
        }
    });
    testAt(37.2, "scene images and introduction default to medium blur; blur is a saved global setting", () => {
        assert.equal(runtime.settingValues.get("soupirBackgroundBlur"), "medium");
        assert.equal(context.settings.soupirBackgroundBlur, "medium");
        assert.equal(setup.SceneBackgrounds.blurPixels(), 3);
        const sceneCss = fs.readFileSync(path.join(STYLES, "40-world/00-scene-backgrounds.css"), "utf8");
        const introCss = fs.readFileSync(path.join(STYLES, "10-prologue/00-intro.css"), "utf8");
        assert.match(sceneCss, /blur\(var\(--scene-background-blur,\s*0px\)\)/);
        assert.match(introCss, /blur\(var\(--scene-background-blur,\s*0px\)\)/);
        assert.match(sceneCss, /brightness\(var\(--scene-background-brightness,/);
        const originalRoot = context.document.documentElement;
        const originalSetting = context.settings.soupirBackgroundBlur;
        const updates = [];
        context.document.documentElement = {
            style: { setProperty(name, value) { updates.push([name, value]); } }
        };
        try {
            for (const [id, pixels] of [["off", 0], ["light", 1], ["medium", 3], ["strong", 6]]) {
                context.settings.soupirBackgroundBlur = id;
                assert.equal(setup.SceneBackgrounds.blurPixels(), pixels);
                setup.SceneBackgrounds.refreshBlur();
                assert.deepEqual(updates.at(-1), ["--scene-background-blur", `${pixels}px`]);
            }
            context.settings.soupirBackgroundBlur = "invalid-old-setting";
            assert.equal(setup.SceneBackgrounds.blurId(), "medium");
            setup.SceneBackgrounds.applyBlur();
            assert.deepEqual(updates.at(-1), ["--scene-background-blur", "3px"]);
        } finally {
            context.document.documentElement = originalRoot;
            context.settings.soupirBackgroundBlur = originalSetting;
        }
    });

    testAt(37.3, "scene blur choices localize in all four languages without modifying SugarCube index values", () => {
        const originalQuery = context.document.querySelector;
        const originalLanguage = context.settings.soupirLanguage;
        const options = ["0", "1", "2", "3"].map(value => ({ value, textContent: "" }));
        const select = { id: "setting-control-soupirbackgroundblur", options };
        const label = { textContent: "" };
        const description = { textContent: "" };
        const nodes = {
            "#setting-control-soupirbackgroundblur": select,
            "#setting-label-soupirbackgroundblur": label,
            "#setting-desc-soupirbackgroundblur": description
        };
        context.document.querySelector = selector => nodes[selector] || null;
        const languages = { English: "en", Français: "fr", Español: "es", Magyar: "hu" };
        try {
            for (const [languageName, code] of Object.entries(languages)) {
                context.settings.soupirLanguage = languageName;
                setup.SceneBackgrounds.localizeBlurSettingsDialog();
                const copy = setup.SceneBackgrounds.BLUR_COPY[code];
                assert.equal(label.textContent, copy.label);
                assert.equal(description.textContent, copy.description);
                assert.deepEqual(options.map(option => option.textContent), [copy.off, copy.light, copy.medium, copy.strong]);
                assert.deepEqual(options.map(option => option.value), ["0", "1", "2", "3"]);
            }
        } finally {
            context.settings.soupirLanguage = originalLanguage;
            context.document.querySelector = originalQuery;
        }
    });

    testAt(38, "difficulty is wired into shared interactions, conversations, events and survival risks", () => {
        const interaction = fs.readFileSync(path.join(JAVASCRIPT, "55-interactions/00-interaction-resolution-system.js"), "utf8");
        const conversation = fs.readFileSync(path.join(JAVASCRIPT, "50-npc/40-npc-conversation-system.js"), "utf8");
        const events = fs.readFileSync(path.join(JAVASCRIPT, "40-world/35-context-events-system.js"), "utf8");
        const survival = ["35-survival/09-survival-activity-system.js", "35-survival/10-survival-system.js"]
            .map(file => fs.readFileSync(path.join(JAVASCRIPT, file), "utf8")).join("\n");
        const social = ["60-social/18-social-actions-base.js", "60-social/20-social-actions-system.js"]
            .map(file => fs.readFileSync(path.join(JAVASCRIPT, file), "utf8")).join("\n");
        assert(interaction.includes("gameDifficulty") && interaction.includes("Difficulty.playerChance"));
        assert(conversation.includes("Difficulty.availabilityChance") && conversation.includes("Difficulty.adverseChance"));
        assert(!events.includes("Difficulty.eventTriggerChance") && events.includes("Difficulty.eventWeightMultiplier"), "Difficulty may bias which event is selected, but never the fixed 5% public trigger chance");
        assert(survival.includes("Difficulty.adverseChance"));
        assert(social.includes("Difficulty.rollModifier"));
    });
    testAt(39, "current saves are stamped and old imported saves are rejected", () => {
        const save = {};
        context.Config.saves.onSave(save);
        assert.equal(save.bastionSaveFormat, setup.SAVE_FORMAT.marker);
        assert.equal(save.bastionSaveFormatVersion, 3);
        assert.equal(save.bastionGameVersion, GAME_VERSION);
        assert.doesNotThrow(() => context.Config.saves.onLoad(save));
        assert.throws(() => context.Config.saves.onLoad({
            bastionSaveFormat: "SOUPIR_THE_BASTION_SAVE_V1",
            bastionSaveFormatVersion: 1,
            bastionGameVersion: "retired"
        }), /older, incompatible version/, "Every pre-v2 imported save must be rejected");
        assert.throws(() => context.Config.saves.onLoad({}), /older, incompatible version/);
    });
    testAt(40, "the active state must use save format v3", () => {
        reset();
        assert.equal(setup.SaveSystem.assertCurrentState(), true);
        setup.WorldState.set("saveFormatVersion", 0);
        assert.throws(() => setup.SaveSystem.assertCurrentState(), /Unsupported save format/);
    });
    testAt(41, "incompatible local slots are removed without touching current v3 saves", () => {
        const storageKeys = [
            "sugarcube:soupir-the-bastion-v0-1:autosave",
            "sugarcube:soupir-the-bastion-v0-0:slots",
            "sugarcube:soupir-the-bastion-save-v3:autosave",
            "unrelated:storage"
        ];
        context.localStorage = {
            get length() { return storageKeys.length; },
            key(index) { return storageKeys[index] || null; },
            removeItem(key) { const index = storageKeys.indexOf(key); if (index >= 0) storageKeys.splice(index, 1); }
        };
        assert.equal(setup.SaveSystem.removeRetiredStorageKeys(), 2, "All known retired save namespaces must be deleted from browser storage");
        assert(storageKeys.some(key => key.includes(setup.SAVE_FORMAT.id)), "The fresh v3 namespace must never be removed by legacy cleanup");
        assert(storageKeys.includes("unrelated:storage"), "Save cleanup must not touch unrelated browser data");
        delete context.localStorage;

        const slots = [
            { id: "soupir-the-bastion" },
            { id: setup.SAVE_FORMAT.id },
            { id: "soupir-the-bastion-v0-0" }
        ];
        let autosave = { id: "soupir-the-bastion" };
        const originalSave = context.Save;
        context.Save = {
            autosave: {
                has: () => Boolean(autosave),
                get: () => autosave,
                delete: () => { autosave = null; return true; }
            },
            slots: {
                length: slots.length,
                has: index => Boolean(slots[index]),
                get: index => slots[index] || null,
                delete: index => { slots[index] = null; return true; }
            }
        };
        assert.equal(setup.SaveSystem.removeIncompatibleBrowserSaves(), 3);
        assert.equal(autosave, null);
        assert.equal(slots[0], null);
        assert.equal(slots[1].id, setup.SAVE_FORMAT.id);
        assert.equal(slots[2], null);
        context.Save = originalSave;
    });
    testAt(42, "the source contains no historical save compatibility pipeline", () => {
        const source = sourceText(JAVASCRIPT, ".js");
        for (const forbidden of [
            "SaveMigration",
            "SAVE_SCHEMA_VERSION",
            "saveSchemaVersion",
            "migrateLegacy",
            "legacyWorkshopMigrated",
            "npcPopulationMigrationVersion"
        ]) assert(!source.includes(forbidden), `Historical save compatibility remains: ${forbidden}`);
    });
    testAt(43, "romantic actions are never available to or resolved against a minor", () => {
        reset();
        const minor = {
            id: "minor-test", age: 16, isMinor: true, romanceEligible: false, traits: [], socialLinks: [],
            playerRelation: { affinity: 100, trust: 100, respect: 100, familiarity: 100, attraction: 100, resentment: 0 },
            interactionProfile: { wallet: 0, carriedItems: [], memory: {} }, state: { currentLocation: 4, activity: "resting" }
        };
        const groups = setup.SocialActions.availableConversationActions(minor);
        assert(!groups.some(group => group.key === "conversation.category.romantic"));
        for (const action of ["flirt", "date", "kiss"]) {
            assert.equal(setup.SocialActions.resolveAction(minor, action).text, "");
        }
    });    testAt(203, "debug relationship shortcuts force genuine social extremes without touching romance", () => {
        reset();
        context.settings.soupirDebug = true;
        const person = {
            id: "debug-relation-person", firstName: "Ada", lastName: "Test", age: 30, alive: true,
            occupation: "worker", traits: [], socialLinks: [], state: { currentLocation: 4, activity: "resting" },
            playerRelation: { familiarity: 12, affinity: 4, trust: 3, respect: 2, fear: 7, attraction: 42, romance: 17, resentment: 9 }
        };
        const maxResult = setup.Debug.setRelationExtreme(person, "max");
        assert.equal(person.playerRelation.familiarity, 100);
        assert.equal(person.playerRelation.affinity, 100);
        assert.equal(person.playerRelation.trust, 100);
        assert.equal(person.playerRelation.respect, 100);
        assert.equal(person.playerRelation.resentment, 0);
        assert.equal(person.playerRelation.attraction, 42);
        assert.equal(person.playerRelation.romance, 17);
        assert.equal(setup.NPC.playerRelationKey(person), "closeFriend");
        assert(maxResult && maxResult.text);

        const minResult = setup.Debug.setRelationExtreme(person, "min");
        assert.equal(person.playerRelation.familiarity, 100);
        assert.equal(person.playerRelation.affinity, -100);
        assert.equal(person.playerRelation.trust, -100);
        assert.equal(person.playerRelation.respect, -100);
        assert.equal(person.playerRelation.resentment, 100);
        assert.equal(person.playerRelation.attraction, 42);
        assert.equal(person.playerRelation.romance, 17);
        assert.equal(setup.NPC.playerRelationKey(person), "enemy");
        assert(minResult && minResult.text);
        context.settings.soupirDebug = false;
    });

    testAt(204, "debug tools are centralized behind one sidebar button and exposed inside conversations", () => {
        const debugSource = fs.readFileSync(path.join(JAVASCRIPT, "10-core/04-debug-render.js"), "utf8");
        const worldSource = fs.readFileSync(path.join(JAVASCRIPT, "40-world/10-world-system.js"), "utf8");
        const conversationSource = fs.readFileSync(path.join(JAVASCRIPT, "40-world/11-world-conversation-ui.js"), "utf8");
        assert(debugSource.includes('wrapper.className = "sidebar-debug-menu"'));
        assert(debugSource.includes('button.textContent = setup.Debug.copy().menuButton'));
        assert(debugSource.includes('copy.consoleButton, setup.Debug.openConsole'));
        assert(debugSource.includes('copy.testFightButton'));
        assert(debugSource.includes('copy.testBurnerFallButton, setup.Debug.openBurnerFallTest'));
        assert(debugSource.includes('setup.t("expedition.burnerFall.p1")') || debugSource.includes('`expedition.burnerFall.${id}`'));
        assert(!worldSource.includes('sidebar-test-fight-button'));
        assert(conversationSource.includes('"debug:relation:max"'));
        assert(conversationSource.includes('"debug:relation:min"'));
        assert(conversationSource.includes('setup.Debug.enabled()'));
    });

    testAt(205, "Burner ending is final: explicit death copy, quit action and debug close all return to the main menu", () => {
        const debugSource = fs.readFileSync(path.join(JAVASCRIPT, "10-core/04-debug-render.js"), "utf8");
        const passageSource = fs.readFileSync(path.join(PASSAGES, "30-bastion/90-burner-fall.twee"), "utf8");
        const frCopy = fs.readFileSync(path.join(JAVASCRIPT, "85-expedition-yard/01-expedition-yard-texts-fr.js"), "utf8");
        assert(frCopy.includes('"expedition.burnerFall.p5"'));
        assert(frCopy.includes('"expedition.burnerFall.quit": "Quitter la partie"'));
        assert(passageSource.includes('setup.t("expedition.burnerFall.p5")'));
        assert(passageSource.includes('setup.t("expedition.burnerFall.quit")'));
        assert(passageSource.includes('Engine.restart()'));
        assert(debugSource.includes('["p1", "p2", "p3", "p4", "p5"]'));
        assert(debugSource.includes('setup.Debug.exitBurnerFallEnding'));
        assert(debugSource.includes('setup.GameModal.close()'));
        assert(debugSource.includes('Engine.restart()'));
        assert(debugSource.includes('"debug-burner-fall-modal burner-fall-screen", setup.Debug.exitBurnerFallEnding'));
    });

    testAt(206, "DEBUG intimacy prototype randomizes Lysa preferences and keeps the action math hidden", () => {
        context.settings.soupirDebug = true;
        const debugSource = fs.readFileSync(path.join(JAVASCRIPT, "10-core/04-debug-render.js"), "utf8");
        const debugCss = fs.readFileSync(path.join(STYLES, "30-interface/15-debug-panel.css"), "utf8");
        assert(debugSource.includes('copy.testSexButton, setup.Debug.openSexTest'));
        assert(debugSource.includes('assets/erotics/backgrounds/shadow_room_01.webp'));
        assert(debugSource.includes('profileId'));
        assert(debugSource.includes('sexTestTension'));
        assert(debugSource.includes('sexTestArousal'));
        assert(debugSource.includes('playerPleasure'));
        assert(!debugSource.includes('sexTestDeltaText'));
        assert(!debugSource.includes('debug-sex-choice-delta'));
        assert(!debugCss.includes('.debug-sex-choice-delta'));

        const gentle = setup.Debug.createSexTestState("gentle");
        const rough = setup.Debug.createSexTestState("rough");
        setup.Debug.applySexTestChoice(gentle, "drawClose");
        setup.Debug.applySexTestChoice(rough, "drawClose");
        setup.Debug.applySexTestChoice(gentle, "intensify");
        setup.Debug.applySexTestChoice(rough, "intensify");
        assert(gentle.tension > rough.tension, "A rough action should stress a gentle Lysa more than a rough-preferring Lysa");
        assert(rough.pleasure > gentle.pleasure, "A rough-preferring Lysa should gain more pleasure from the same rough action");

        const frustrated = setup.Debug.createSexTestState("rough");
        for (let index = 0; index < 6 && !frustrated.ended && !frustrated.dominantTriggered; index += 1) {
            const available = setup.Debug.sexTestChoices(frustrated.stage);
            const tender = available.find(choice => choice.tone === "tender");
            if (tender) setup.Debug.applySexTestChoice(frustrated, tender.id);
            else {
                const listen = available.find(choice => choice.tone === "listen") || available[0];
                setup.Debug.applySexTestChoice(frustrated, listen.id);
            }
        }
        assert.equal(frustrated.dominantTriggered, true, "Repeatedly mismatching a rough-preferring Lysa should let her take over");
        assert.equal(frustrated.stage, "lysaDominant");

        const selfish = setup.Debug.createSexTestState("gentle");
        setup.Debug.applySexTestChoice(selfish, "selfFocus");
        while (!selfish.ended && selfish.round < 8) {
            const chase = setup.Debug.sexTestChoices(selfish.stage).find(choice => choice.id === "chaseClimax" || choice.id === "selfFocus");
            if (!chase) break;
            setup.Debug.applySexTestChoice(selfish, chase.id);
        }
        assert.equal(selfish.ending, "selfishClimax");
        assert(selfish.selfishness >= 30);
        context.settings.soupirDebug = false;
    });

    testAt(207, "DEBUG assault prototype uses hidden skills, stronger contextual choices and non-graphic narration", () => {
        context.settings.soupirDebug = true;
        const debugSource = fs.readFileSync(path.join(JAVASCRIPT, "10-core/04-debug-render.js"), "utf8");
        const debugCopy = fs.readFileSync(path.join(JAVASCRIPT, "10-core/03-debug-record.js"), "utf8");
        assert(debugSource.includes('copy.testAssaultButton, setup.Debug.openAssaultTest'));
        assert(debugSource.includes('debug-assault-test-modal'));
        assert(debugSource.includes('debugSkillValue'));
        assert(!debugSource.includes('assaultSkillHint'), "Skill names must never be rendered beside assault choices");
        assert(!debugSource.includes('debug-assault-skill-hint'), "The assault UI must not expose skill hints");
        assert(debugSource.includes('headbutt') && debugSource.includes('biteHand') && debugSource.includes('playDead'));
        assert(debugSource.includes('turnThemAgainst') && debugSource.includes('slamDoor'));
        assert(debugSource.includes('assaultStageNarrative'));
        assert(debugCopy.includes('assaultTestNote'));
        assert(debugCopy.includes('non graphique') || debugCopy.includes('non-graphic'));

        assert.equal(setup.Debug.createAssaultTestState(2).attackers, 2);
        assert.equal(setup.Debug.createAssaultTestState(3).attackers, 3);

        const originalSkill = setup.Debug.debugSkillValue;
        try {
            setup.Debug.debugSkillValue = () => 5;
            const strong = setup.Debug.createAssaultTestState(2);
            setup.Debug.applyAssaultTestChoice(strong, "shoulderPast", 10);
            assert(strong.escape >= 55);

            setup.Debug.debugSkillValue = () => 0;
            const weak = setup.Debug.createAssaultTestState(3);
            setup.Debug.applyAssaultTestChoice(weak, "shoulderPast", 1);
            assert(weak.escape < strong.escape);
            assert(weak.pain > strong.pain);
        } finally {
            setup.Debug.debugSkillValue = originalSkill;
        }

        const submitted = setup.Debug.createAssaultTestState(2);
        submitted.stage = "assault";
        const initialControl = submitted.attackerControl;
        const initialPanic = submitted.panic;
        setup.Debug.applyAssaultTestChoice(submitted, "submit");
        assert(submitted.attackerControl > initialControl);
        assert(submitted.panic < initialPanic + 10);
        context.settings.soupirDebug = false;
    });

    testAt(208, "InteractiveEncounter is scene-agnostic and both DEBUG prototypes run through the reusable engine", () => {
        const engineSource = fs.readFileSync(path.join(JAVASCRIPT, "10-core/04-interactive-encounter.js"), "utf8");
        const debugSource = fs.readFileSync(path.join(JAVASCRIPT, "10-core/04-debug-render.js"), "utf8");
        assert(!engineSource.includes("setup.Debug"), "The reusable encounter engine must not depend on DEBUG.");
        assert(!engineSource.includes("Lysa"), "The reusable encounter engine must not know any intimacy character.");
        assert(!engineSource.toLowerCase().includes("assault"), "The reusable encounter engine must not know any assault scene.");
        assert(debugSource.includes('setup.InteractiveEncounter.register({'));
        assert(debugSource.includes('id: "debug.intimacy.lysa"'));
        assert(debugSource.includes('id: "debug.assault.survival"'));

        let committed = 0;
        setup.InteractiveEncounter.register({
            id: "test.negotiation",
            initialStage: "opening",
            meters: {
                patience: { min: 0, max: 100 },
                leverage: { min: 0, max: 100 }
            },
            initialState: {
                patience: 50,
                leverage: 10,
                round: 0,
                stage: "opening",
                ended: false,
                ending: ""
            },
            stages: {
                opening: [
                    { id: "listen", automatic: true, effect: { patience: 15, leverage: 5 }, next: "offer" }
                ],
                offer: [
                    { id: "press", skills: [["oratory", 2]], difficulty: 8, success: { leverage: 35 }, failure: { patience: -20 }, successNext: "done", failureNext: "done" }
                ],
                done: []
            },
            skillResolver() {
                return 3;
            },
            evaluateEnding(state) {
                if (state.stage === "done") {
                    state.ended = true;
                    state.ending = state.leverage >= 40 ? "deal" : "walkAway";
                }
            },
            commit() {
                committed += 1;
            }
        });

        const negotiation = setup.InteractiveEncounter.create("test.negotiation", { mode: "persistent" });
        setup.InteractiveEncounter.apply("test.negotiation", negotiation, "listen");
        assert.equal(negotiation.stage, "offer");
        assert.equal(negotiation.patience, 65);
        setup.InteractiveEncounter.apply("test.negotiation", negotiation, "press", { forcedRoll: 5 });
        assert.equal(negotiation.ended, true);
        assert.equal(negotiation.ending, "deal");
        assert.equal(negotiation.leverage, 50);
        assert.equal(committed, 1, "A persistent encounter should commit its consequences once when it ends.");

        const debugNegotiation = setup.InteractiveEncounter.create("test.negotiation", { mode: "debug" });
        setup.InteractiveEncounter.apply("test.negotiation", debugNegotiation, "listen");
        setup.InteractiveEncounter.apply("test.negotiation", debugNegotiation, "press", { forcedRoll: 5 });
        assert.equal(debugNegotiation.ended, true);
        assert.equal(committed, 1, "A DEBUG encounter must never commit persistent consequences.");

        context.settings.soupirDebug = true;
        const intimacy = setup.Debug.createSexTestState("mixed");
        const assault = setup.Debug.createAssaultTestState(2);
        assert.equal(intimacy.encounterId, "debug.intimacy.lysa");
        assert.equal(assault.encounterId, "debug.assault.survival");
        assert.equal(intimacy.encounterMode, "debug");
        assert.equal(assault.encounterMode, "debug");
        context.settings.soupirDebug = false;
    });

    testAt(209, "DEBUG encounter adapters are explicit and public encounter methods are defined only once", () => {
        const debugSource = fs.readFileSync(path.join(JAVASCRIPT, "10-core/04-debug-render.js"), "utf8");
        const publicMethods = [
            "createSexTestState", "applySexTestChoice", "renderSexTestContent", "openSexTest",
            "createAssaultTestState", "assaultCheck", "applyAssaultEffects", "applyAssaultTestChoice",
            "renderAssaultTestContent", "openAssaultTest"
        ];
        for (const method of publicMethods) {
            const pattern = new RegExp(`setup\\.Debug\\.${method}\\s*=\\s*function`, "g");
            assert.equal((debugSource.match(pattern) || []).length, 1, `${method} should have one public definition.`);
        }
        for (const method of ["createSexState", "applySexChoice"]) {
            assert(debugSource.includes(`setup.Debug._encounterSceneAdapters.${method} = setup.IntimacyCore.`), `${method} must delegate to the production intimacy core.`);
        }
        for (const method of ["renderSex", "createAssaultState", "assaultCheck", "assaultEffects", "applyAssaultChoice", "renderAssault"]) {
            assert(debugSource.includes(`setup.Debug._encounterSceneAdapters.${method} = function`), `${method} debug adapter should remain explicit.`);
        }
        const romanceSource = fs.readFileSync(path.join(JAVASCRIPT, "60-social/22-romance-dates.js"), "utf8");
        assert(romanceSource.includes("setup.IntimacyCore"), "Runtime romance must use the production intimacy core.");
        assert(!romanceSource.includes("setup.Debug"), "Runtime romance must not depend on the debug namespace.");
        assert(!debugSource.includes("createSexState: setup.Debug.createSexTestState"));
        assert(!debugSource.includes("createAssaultState: setup.Debug.createAssaultTestState"));
    });

    testAt(30.5, "JavaScript style validation keeps whitespace clean and social dialogue keys consistent", () => {
        const quotedIdentifierKeys = [];
        const whitespaceViolations = [];
        for (const file of walk(JAVASCRIPT, ".js")) {
            const relative = path.relative(JAVASCRIPT, file).split(path.sep).join("/");
            fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((line, index) => {
                if (/\t/.test(line) || /[ \t]+$/.test(line)) whitespaceViolations.push(`${relative}:${index + 1}`);
                if (/^60-social\/1[0-3]-social-dialogue-(?:en|fr|es|hu)\.js$/.test(relative)
                    && /^\s*"[A-Za-z_$][A-Za-z0-9_$]*"\s*:/.test(line)) {
                    quotedIdentifierKeys.push(`${relative}:${index + 1}`);
                }
            });
        }
        assert.deepEqual(whitespaceViolations, []);
        assert.deepEqual(quotedIdentifierKeys, []);
    });


    testAt(37.3, "text size preference scales the whole interface and is localized", () => {
        assert.equal(runtime.settingValues.get("soupirTextSize"), "normal");
        const saved = context.settings.soupirTextSize, root = context.document.documentElement;
        if (!root.style) root.style = {};
        try {
            for (const [id, percent] of [["smaller", 80], ["small", 90], ["normal", 100], ["large", 112], ["larger", 125]]) {
                context.settings.soupirTextSize = id;
                setup.TextSize.apply();
                assert.equal(root.style.fontSize, percent + "%");
            }
            context.settings.soupirTextSize = "unknown";
            assert.equal(setup.TextSize.currentId(), "normal");
            for (const lang of ["en", "fr", "es", "hu"]) {
                const copy = setup.TextSize.COPY[lang];
                assert(copy.label && copy.description && setup.TextSize.IDS.every(id => copy[id]), lang);
            }
            const base = fs.readFileSync(path.join(STYLES, "00-core", "10-base.css"), "utf8");
            assert(!/font-size:\s*16px/.test(base), "the body text must follow the root size");
            /* v0.4.0: an optional compact layout, off by default, set as a class on <html>. */
            assert.equal(runtime.settingValues.get("soupirCompactLayout"), false, "the usual layout stays the default");
            const classes = new Set();
            const savedList = root.classList;
            root.classList = { toggle: (name, on) => { if (on) classes.add(name); else classes.delete(name); } };
            try {
                context.settings.soupirCompactLayout = true;
                setup.CompactLayout.apply();
                assert(classes.has("soupir-compact"));
                context.settings.soupirCompactLayout = false;
                setup.CompactLayout.apply();
                assert(!classes.has("soupir-compact"));
            } finally {
                root.classList = savedList;
                context.settings.soupirCompactLayout = false;
            }
            for (const lang of ["en", "fr", "es", "hu"]) assert(setup.CompactLayout.COPY[lang].label && setup.CompactLayout.COPY[lang].description, lang);
            const narrative = fs.readFileSync(path.join(STYLES, "00-core", "40-narrative.css"), "utf8");
            assert(narrative.includes("html.soupir-compact .story-text-block"), "the compact layout has its rules");
        } finally {
            context.settings.soupirTextSize = saved;
            setup.TextSize.apply();
        }
    });
}
