import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { findDuplicateTranslationKeys } from "./i18n-tools.mjs";

const THIS_DIRECTORY = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_MANIFEST_PATH = path.join(THIS_DIRECTORY, "javascript-manifest.json");
export const DEFAULT_VERSION_PATH = path.resolve(THIS_DIRECTORY, "..", "version.json");

export function readGameVersion(versionPath = DEFAULT_VERSION_PATH) {
    let data;
    try {
        data = JSON.parse(fs.readFileSync(versionPath, "utf8"));
    } catch (error) {
        throw new Error(`Unable to read game version ${versionPath}: ${error.message}`);
    }
    const version = String(data && data.gameVersion || "").trim();
    if (!/^\d+\.\d+\.\d+$/.test(version)) {
        throw new Error(`Invalid gameVersion in ${versionPath}: ${version || "missing"}`);
    }
    return version;
}

/* Fingerprint of every source module. The version number alone cannot tell two
 * different builds of the same version apart: the program and its language
 * packs both carry this id, so files from two builds are recognised. */
export function computeBuildId(gameVersion, moduleSources) {
    const hash = crypto.createHash("sha256").update(gameVersion, "utf8");
    for (const module of moduleSources) hash.update(`\0${module.path}\0${module.source}`, "utf8");
    return hash.digest("hex").slice(0, 12);
}

function toPosix(value) {
    return value.split(path.sep).join("/");
}

function listJavaScriptFiles(directory) {
    const files = [];
    const visit = current => {
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
            const absolute = path.join(current, entry.name);
            if (entry.isDirectory()) {
                visit(absolute);
            } else if (entry.isFile() && entry.name.endsWith(".js")) {
                files.push(toPosix(path.relative(directory, absolute)));
            }
        }
    };
    visit(directory);
    return files.sort((left, right) => left.localeCompare(right, "en"));
}

function assert(condition, message, errors) {
    if (!condition) errors.push(message);
}

function parseSetupAssignments(source, modulePath) {
    const assignmentPattern = /^\s*(setup\.[A-Za-z_$][A-Za-z0-9_$]*(?:\.[A-Za-z_$][A-Za-z0-9_$]*)*)\s*=\s*(.*)$/gm;
    const assignments = [];
    let match;
    while ((match = assignmentPattern.exec(source)) !== null) {
        const symbol = match[1];
        const rightHandSide = match[2] || "";
        const normalizedRightHandSide = rightHandSide.replace(/\s+/g, "");
        const guarded = normalizedRightHandSide.startsWith(`${symbol}||`);
        const line = source.slice(0, match.index).split("\n").length;
        assignments.push({ symbol, path: modulePath, line, guarded });
    }
    return assignments;
}

function detectCrossFileCollisions(moduleSources, allowedOverrides, errors) {
    const assignmentsBySymbol = new Map();
    for (const module of moduleSources) {
        for (const assignment of parseSetupAssignments(module.source, module.path)) {
            if (assignment.guarded) continue;
            if (!assignmentsBySymbol.has(assignment.symbol)) assignmentsBySymbol.set(assignment.symbol, []);
            assignmentsBySymbol.get(assignment.symbol).push(assignment);
        }
    }

    const observedOverrides = new Set();
    const collisions = [];
    for (const [symbol, assignments] of assignmentsBySymbol.entries()) {
        const filePaths = [...new Set(assignments.map(assignment => assignment.path))];
        if (filePaths.length < 2) continue;

        for (let index = 1; index < filePaths.length; index += 1) {
            const from = filePaths[index - 1];
            const to = filePaths[index];
            const allowance = allowedOverrides.find(entry => entry.symbol === symbol && entry.from === from && entry.to === to);
            if (!allowance) {
                collisions.push({ symbol, from, to, assignments });
            } else {
                observedOverrides.add(`${symbol}|${from}|${to}`);
            }
        }
    }

    for (const collision of collisions) {
        const locations = collision.assignments.map(item => `${item.path}:${item.line}`).join(", ");
        errors.push(`Unapproved setup assignment collision for ${collision.symbol}: ${locations}`);
    }

    for (const allowance of allowedOverrides) {
        const key = `${allowance.symbol}|${allowance.from}|${allowance.to}`;
        assert(observedOverrides.has(key), `Stale allowedOverrides entry for ${allowance.symbol}: ${allowance.from} -> ${allowance.to}`, errors);
        assert(typeof allowance.reason === "string" && allowance.reason.trim().length > 0,
            `Allowed override ${allowance.symbol} must include a reason.`, errors);
    }

    return {
        collisionCount: collisions.length,
        allowedOverrideCount: observedOverrides.size
    };
}


function validateDistrictArchitecture(manifest, moduleIds, modulePaths, indexById, errors) {
    const contract = manifest.districtArchitecture;
    assert(contract && typeof contract === "object", "Manifest districtArchitecture is required.", errors);
    if (!contract || typeof contract !== "object") return { districtCount: 0, requiredModuleCount: 0 };

    assert(Array.isArray(contract.languages) && contract.languages.length > 0,
        "districtArchitecture.languages must be a non-empty array.", errors);
    assert(Array.isArray(contract.categories) && contract.categories.length > 0,
        "districtArchitecture.categories must be a non-empty array.", errors);
    assert(Array.isArray(contract.districts) && contract.districts.length > 0,
        "districtArchitecture.districts must be a non-empty array.", errors);

    const expectedLanguages = ["en", "fr", "es", "hu"];
    const expectedCategories = ["data", "state", "economy", "career", "events", "interface"];
    assert(JSON.stringify(contract.languages) === JSON.stringify(expectedLanguages),
        `districtArchitecture.languages must be ${expectedLanguages.join(", ")}.`, errors);
    assert(JSON.stringify(contract.categories) === JSON.stringify(expectedCategories),
        `districtArchitecture.categories must be ${expectedCategories.join(", ")}.`, errors);

    const categoryPrefixes = { data: "10", state: "20", economy: "30", career: "40", events: "50", interface: "60" };
    const languagePrefixes = { en: "00", fr: "01", es: "02", hu: "03" };
    const districtIds = new Set();
    const districtFolders = new Set();
    let requiredModuleCount = 0;
    let extensionModuleCount = 0;

    for (const district of contract.districts || []) {
        const id = district?.id;
        const folder = district?.folder;
        assert(typeof id === "string" && /^[a-z0-9][a-z0-9-]*$/.test(id || ""),
            `Invalid district architecture id: ${String(id)}`, errors);
        assert(typeof folder === "string" && /^[0-9]{2}-[a-z0-9-]+$/.test(folder || ""),
            `Invalid district architecture folder: ${String(folder)}`, errors);
        if (!id || !folder) continue;
        assert(!districtIds.has(id), `Duplicate district architecture id: ${id}`, errors);
        assert(!districtFolders.has(folder), `Duplicate district architecture folder: ${folder}`, errors);
        districtIds.add(id);
        districtFolders.add(folder);

        const expectedPaths = new Set();
        let previousTextId = null;
        for (const language of expectedLanguages) {
            const moduleId = `district.${id}.texts-${language}`;
            const modulePath = `${folder}/${languagePrefixes[language]}-${id}-texts-${language}.js`;
            expectedPaths.add(modulePath);
            requiredModuleCount += 1;
            assert(moduleIds.has(moduleId), `District ${id} is missing module ${moduleId}.`, errors);
            assert(modulePaths.has(modulePath), `District ${id} is missing path ${modulePath}.`, errors);
            if (previousTextId && indexById.has(previousTextId) && indexById.has(moduleId)) {
                assert(indexById.get(previousTextId) < indexById.get(moduleId),
                    `District ${id} text module ${moduleId} must load after ${previousTextId}.`, errors);
            }
            previousTextId = moduleId;
        }

        let previousCategoryId = previousTextId;
        for (const category of expectedCategories) {
            const moduleId = `district.${id}.${category}`;
            const modulePath = `${folder}/${categoryPrefixes[category]}-${id}-${category}.js`;
            expectedPaths.add(modulePath);
            requiredModuleCount += 1;
            assert(moduleIds.has(moduleId), `District ${id} is missing module ${moduleId}.`, errors);
            assert(modulePaths.has(modulePath), `District ${id} is missing path ${modulePath}.`, errors);
            if (previousCategoryId && indexById.has(previousCategoryId) && indexById.has(moduleId)) {
                assert(indexById.get(previousCategoryId) < indexById.get(moduleId),
                    `District ${id} module ${moduleId} must load after ${previousCategoryId}.`, errors);
            }
            previousCategoryId = moduleId;
        }

        const extensions = Array.isArray(district.extensions) ? district.extensions : [];
        let previousExtensionId = previousCategoryId;
        for (const extension of extensions) {
            const extensionId = extension?.id;
            const modulePath = extension?.path;
            const moduleId = `district.${id}.${extensionId}`;
            assert(typeof extensionId === "string" && /^[a-z0-9][a-z0-9-]*$/.test(extensionId || ""),
                `District ${id} has an invalid extension id: ${String(extensionId)}`, errors);
            assert(typeof modulePath === "string" && modulePath.startsWith(`${folder}/`) && modulePath.endsWith(".js"),
                `District ${id} has an invalid extension path: ${String(modulePath)}`, errors);
            if (!extensionId || !modulePath) continue;
            expectedPaths.add(modulePath);
            extensionModuleCount += 1;
            assert(moduleIds.has(moduleId), `District ${id} is missing extension module ${moduleId}.`, errors);
            assert(modulePaths.has(modulePath), `District ${id} is missing extension path ${modulePath}.`, errors);
            if (previousExtensionId && indexById.has(previousExtensionId) && indexById.has(moduleId)) {
                assert(indexById.get(previousExtensionId) < indexById.get(moduleId),
                    `District ${id} extension ${moduleId} must load after ${previousExtensionId}.`, errors);
            }
            previousExtensionId = moduleId;
        }

        const declaredDistrictPaths = [...modulePaths].filter(modulePath => modulePath.startsWith(`${folder}/`));
        for (const modulePath of declaredDistrictPaths) {
            assert(expectedPaths.has(modulePath),
                `District ${id} contains a non-standard JavaScript module: ${modulePath}`, errors);
        }
        for (const expectedPath of expectedPaths) {
            assert(declaredDistrictPaths.includes(expectedPath),
                `District ${id} is missing standard JavaScript module: ${expectedPath}`, errors);
        }
    }

    return { districtCount: districtIds.size, requiredModuleCount, extensionModuleCount };
}


function validateSourcePolicies(moduleSources, errors) {
    const stateGateway = "10-core/00-state-access.js";
    const forbiddenLegacyReputation = /setup\.(DistrictReputation|BastionReputation|IndividualReputation|ReputationContext)\b/;
    const rawDomainRoot = /setup\.(?:WorldState|PlayerState|Economy|NPCState|Reputation)\.root\s*\(/;
    const directRecordProperty = /setup\.(?:WorldState|PlayerState|Economy|NPCState|Reputation)\.record\(\)\s*(?:\.|\[)/;
    const semanticGetterAssignment = /setup\.(?:(?:Economy\.(?:tokens|inventory|supply))|(?:PlayerState\.(?:stress|fatigue|hunger|thirst|health|intoxication|character|injuries|stat))|(?:WorldState\.(?:currentDay|currentHour|currentMinute|locationId|locationKey|employment|bastionStatus|housingStatus|occupation|travelContext|tasks|hasSeenMap))|(?:NPCState\.population))\([^;\n]*?\)\s*(?:[+\-*/%]?=)(?![=>])/;
    for (const module of moduleSources) {
        module.source.split(/\r?\n/).forEach((line, index) => {
            if (/\t/.test(line)) errors.push(`Tab indentation is forbidden in JavaScript sources: ${module.path}:${index + 1}`);
            if (/[ \t]+$/.test(line)) errors.push(`Trailing whitespace is forbidden in JavaScript sources: ${module.path}:${index + 1}`);
        });
        /* Name a system after what it does, not the version that added it. */
        const versioned = module.source.match(/\bsetup\??\.[A-Z][A-Za-z]*\d{3}[a-z]?\b/);
        if (versioned) errors.push(`Versioned setup namespace ${versioned[0]} in ${module.path}: use a descriptive name.`);
        if (/-v?\d{3}[a-z]?\.js$/.test(module.path)) {
            errors.push(`Versioned JavaScript file name ${module.path}: name the file after what it does.`);
        }
        if (module.path !== stateGateway && /\bState\.variables\b/.test(module.source)) {
            errors.push(`Direct State.variables access is forbidden outside ${stateGateway}: ${module.path}`);
        }
        if (module.path !== stateGateway && rawDomainRoot.test(module.source)) {
            errors.push(`Raw domain .root() access is forbidden outside ${stateGateway}: ${module.path}`);
        }
        if (module.path !== stateGateway && directRecordProperty.test(module.source)) {
            errors.push(`Direct record properties are forbidden; use semantic APIs or a local semantic record view in ${module.path}`);
        }
        if (module.path !== stateGateway) {
            module.source.split(/\r?\n/).forEach((line, index) => {
                if (/setup\.(?:WorldState|PlayerState|Economy|NPCState|Reputation)\.record\(\)/.test(line)
                    && !/state-record:\s*ensure\b/.test(line)) {
                    errors.push(`State record views are reserved for explicitly marked ensure code: ${module.path}:${index + 1}`);
                }
            });
        }
        if (module.path !== stateGateway && semanticGetterAssignment.test(module.source)) {
            errors.push(`Semantic state getters are read-only; use their set/change/pay/credit counterparts in ${module.path}`);
        }
        if (/\bMath\.random\s*\(/.test(module.source)) {
            errors.push(`Direct Math.random use is forbidden; use setup.RNG instead: ${module.path}`);
        }
        if (forbiddenLegacyReputation.test(module.source)) {
            errors.push(`Legacy reputation facade is forbidden; use setup.Reputation: ${module.path}`);
        }
        if (/^60-social\/1[0-3]-social-dialogue-(?:en|fr|es|hu)\.js$/.test(module.path)) {
            module.source.split(/\r?\n/).forEach((line, index) => {
                if (/^\s*"[A-Za-z_$][A-Za-z0-9_$]*"\s*:/.test(line)) {
                    errors.push(`Quote-free identifier keys are required in social dialogue tables: ${module.path}:${index + 1}`);
                }
            });
        }
    }

    const requiredRegistryConsumers = new Map([
        ["45-central-square/10-central-square-data.js", /setup\.Items\.marketCatalog\("central"\)/],
        ["85-expedition-yard/10-expedition-yard-data.js", /setup\.Items\.marketObject\("expeditionRelics"\)/],
        ["49-warehouses/10-warehouses-data.js", /setup\.Items\.marketObject\("warehouseRequisitions"\)/],
        ["46-workshops/10-workshops-data.js", /setup\.Items\.marketObject\("workshopOrders"\)/],
        ["48-mycelium-works/10-mycelium-works-data.js", /setup\.Items\.marketCatalog\("myceliumContraband"\)/]
    ]);
    const sourceByPath = new Map(moduleSources.map(module => [module.path, module.source]));
    for (const [modulePath, pattern] of requiredRegistryConsumers) {
        const source = sourceByPath.get(modulePath) || "";
        if (!pattern.test(source)) errors.push(`Market module must read the central setup.Items registry: ${modulePath}`);
    }
}

function detectDependencyCycles(modules, errors) {
    const byId = new Map(modules.map(module => [module.id, module]));
    const visiting = new Set();
    const visited = new Set();

    const visit = (id, stack) => {
        if (visited.has(id)) return;
        if (visiting.has(id)) {
            const cycleStart = stack.indexOf(id);
            const cycle = [...stack.slice(cycleStart), id].join(" -> ");
            errors.push(`JavaScript dependency cycle detected: ${cycle}`);
            return;
        }
        visiting.add(id);
        const module = byId.get(id);
        for (const dependency of module?.after || []) visit(dependency, [...stack, id]);
        visiting.delete(id);
        visited.add(id);
    };

    for (const module of modules) visit(module.id, []);
}

export function loadAndValidateManifest(manifestPath = DEFAULT_MANIFEST_PATH) {
    const errors = [];
    const absoluteManifestPath = path.resolve(manifestPath);
    let rawManifest;
    let manifest;

    try {
        rawManifest = fs.readFileSync(absoluteManifestPath, "utf8");
        manifest = JSON.parse(rawManifest);
    } catch (error) {
        throw new Error(`Unable to read JavaScript manifest ${absoluteManifestPath}: ${error.message}`);
    }

    const manifestDirectory = path.dirname(absoluteManifestPath);
    assert(manifest && typeof manifest === "object", "Manifest root must be an object.", errors);
    assert(manifest.manifestVersion === 1, "Unsupported or missing manifestVersion; expected 1.", errors);
    assert(typeof manifest.sourceRoot === "string" && manifest.sourceRoot.length > 0, "Manifest sourceRoot is required.", errors);
    assert(typeof manifest.bundleOutput === "string" && manifest.bundleOutput.length > 0, "Manifest bundleOutput is required.", errors);
    assert(Array.isArray(manifest.modules) && manifest.modules.length > 0, "Manifest modules must be a non-empty array.", errors);
    assert(Array.isArray(manifest.allowedOverrides), "Manifest allowedOverrides must be an array.", errors);

    if (errors.length) throw new Error(errors.join("\n"));

    const sourceRoot = path.resolve(manifestDirectory, manifest.sourceRoot);
    assert(fs.existsSync(sourceRoot) && fs.statSync(sourceRoot).isDirectory(), `JavaScript sourceRoot does not exist: ${sourceRoot}`, errors);

    const moduleIds = new Set();
    const modulePaths = new Set();
    const indexById = new Map();

    manifest.modules.forEach((module, index) => {
        assert(module && typeof module === "object", `Module at index ${index} must be an object.`, errors);
        assert(typeof module.id === "string" && /^[a-z0-9][a-z0-9.-]*$/.test(module.id || ""),
            `Module at index ${index} has an invalid id: ${String(module?.id)}`, errors);
        assert(typeof module.path === "string" && module.path.endsWith(".js"),
            `Module ${String(module?.id)} must reference a .js file.`, errors);
        assert(Array.isArray(module.after), `Module ${String(module?.id)} must define an after array.`, errors);
        if (moduleIds.has(module.id)) errors.push(`Duplicate module id: ${module.id}`);
        if (modulePaths.has(module.path)) errors.push(`Duplicate module path: ${module.path}`);
        moduleIds.add(module.id);
        modulePaths.add(module.path);
        indexById.set(module.id, index);
    });

    for (const module of manifest.modules) {
        for (const dependency of module.after) {
            assert(moduleIds.has(dependency), `Module ${module.id} depends on unknown module ${dependency}.`, errors);
            if (indexById.has(dependency)) {
                assert(indexById.get(dependency) < indexById.get(module.id),
                    `Module ${module.id} must appear after ${dependency} in the manifest.`, errors);
            }
        }
    }

    detectDependencyCycles(manifest.modules, errors);
    const districtArchitectureReport = validateDistrictArchitecture(manifest, moduleIds, modulePaths, indexById, errors);

    const diskFiles = listJavaScriptFiles(sourceRoot);
    const diskFileSet = new Set(diskFiles);
    for (const modulePath of modulePaths) {
        assert(diskFileSet.has(modulePath), `Manifest references a missing JavaScript file: ${modulePath}`, errors);
    }
    for (const diskFile of diskFiles) {
        assert(modulePaths.has(diskFile), `JavaScript file is not declared in the manifest: ${diskFile}`, errors);
    }

    const moduleSources = [];
    for (const module of manifest.modules) {
        const absolutePath = path.resolve(sourceRoot, module.path);
        assert(absolutePath.startsWith(`${sourceRoot}${path.sep}`), `Module path escapes sourceRoot: ${module.path}`, errors);
        if (!fs.existsSync(absolutePath)) continue;
        const source = fs.readFileSync(absolutePath, "utf8").replace(/^\uFEFF/, "");
        try {
            new vm.Script(source, { filename: module.path });
        } catch (error) {
            errors.push(`JavaScript syntax error in ${module.path}: ${error.message}`);
        }
        moduleSources.push({ ...module, absolutePath, source });
    }

    const collisionReport = detectCrossFileCollisions(moduleSources, manifest.allowedOverrides, errors);
    validateSourcePolicies(moduleSources, errors);
    const duplicateTranslationKeys = findDuplicateTranslationKeys(moduleSources);
    for (const duplicate of duplicateTranslationKeys) {
        errors.push(`Duplicate translation key ${duplicate.language}:${duplicate.key}: ${duplicate.first.path}:${duplicate.first.line} and ${duplicate.duplicate.path}:${duplicate.duplicate.line}`);
    }

    if (errors.length) {
        throw new Error(errors.join("\n"));
    }

    const gameVersion = readGameVersion();

    return {
        manifest,
        rawManifest,
        gameVersion,
        buildId: computeBuildId(gameVersion, moduleSources),
        absoluteManifestPath,
        manifestDirectory,
        sourceRoot,
        moduleSources,
        diskFiles,
        collisionReport,
        districtArchitectureReport,
        i18nReport: { duplicateTranslationKeys: 0 }
    };
}

/* `split` comes from language-packs.mjs: the modules it lists are left out
 * of the main bundle and loaded at runtime as per-language packs. */
export function createBundle(validation, { developerTools = false, split = null } = {}) {
    const manifestHash = crypto.createHash("sha256").update(validation.rawManifest, "utf8").digest("hex");
    const excluded = split ? split.excludedPaths : new Set();
    const modules = validation.moduleSources.filter(module => !excluded.has(module.path));
    const sections = modules.map(module => {
        const source = module.source.endsWith("\n") ? module.source : `${module.source}\n`;
        return [
            `/* ===== BEGIN MODULE: ${module.id} (${module.path}) ===== */`,
            source.trimEnd(),
            `/* ===== END MODULE: ${module.id} ===== */`
        ].join("\n");
    });

    const header = [
        "/*!",
        ` * ${validation.manifest.project || "SOUPIR: The Bastion"} - deterministic JavaScript bundle`,
        " * Generated from src/build/javascript-manifest.json.",
        " * Do not edit this file directly; edit the source modules and rebuild.",
        ` * Manifest SHA-256: ${manifestHash}`,
        ` * Module count: ${modules.length}`,
        ` * Game version: ${validation.gameVersion}`,
        split ? ` * Language packs loaded separately: ${split.languages.join(", ")}` : " * All languages included.",
        " */"
    ].join("\n");

    const generatedVersion = `/* Generated from src/version.json and build profile. */\nsetup.GAME_VERSION = ${JSON.stringify(validation.gameVersion)};\nsetup.BUILD_ID = ${JSON.stringify(validation.buildId)};\nsetup.DEVELOPER_TOOLS = ${developerTools === true};\nsetup.LANGUAGE_PACKS = ${JSON.stringify(split ? split.languages : [])};`;
    // Packs preloaded by the page head are applied once every module exists.
    const footer = split ? "\n\n/* Generated: apply the language pack preloaded by the page head. */\nsetup.LanguagePacks.applyPreloaded();" : "";
    // One strict directive for the WHOLE generated script, before build metadata.
    // The per-module directives otherwise become inert string expressions.
    return `${header}\n\n"use strict";\n\n${generatedVersion}\n\n${sections.join("\n\n")}${footer}\n`;
}

export function writeBundle(validation, outputOverride = null, { developerTools = false, split = null } = {}) {
    const outputPath = path.resolve(
        validation.manifestDirectory,
        outputOverride || validation.manifest.bundleOutput
    );
    const bundle = createBundle(validation, { developerTools, split });
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, bundle, "utf8");

    const bundleHash = crypto.createHash("sha256").update(bundle, "utf8").digest("hex");
    fs.writeFileSync(`${outputPath}.sha256`, `${bundleHash}  ${path.basename(outputPath)}\n`, "utf8");

    try {
        new vm.Script(bundle, { filename: outputPath });
    } catch (error) {
        throw new Error(`Generated bundle is not valid JavaScript: ${error.message}`);
    }

    return { outputPath, bundleHash, bytes: Buffer.byteLength(bundle, "utf8") };
}
