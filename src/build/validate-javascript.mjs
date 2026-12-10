#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadAndValidateManifest, DEFAULT_MANIFEST_PATH } from "./javascript-tools.mjs";
import { loadAssetManifest, validateAssetManifestAgainstSources } from "./asset-tools.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");

const args = process.argv.slice(2);
let manifestPath = DEFAULT_MANIFEST_PATH;
for (let index = 0; index < args.length; index += 1) {
    if (args[index] === "--manifest") {
        manifestPath = path.resolve(args[index + 1] || "");
        index += 1;
    } else {
        console.error(`Unknown argument: ${args[index]}`);
        process.exit(2);
    }
}

try {
    const result = loadAndValidateManifest(manifestPath);
    const dependencyCount = result.manifest.modules.reduce((total, module) => total + module.after.length, 0);
    const assets = validateAssetManifestAgainstSources(SRC, loadAssetManifest());
    console.log("JavaScript manifest validation passed.");
    console.log(`Modules: ${result.moduleSources.length}`);
    console.log(`Declared ordering dependencies: ${dependencyCount}`);
    console.log(`Approved intentional overrides: ${result.collisionReport.allowedOverrideCount}`);
    console.log(`Standard districts: ${result.districtArchitectureReport.districtCount}`);
    console.log(`Required district modules: ${result.districtArchitectureReport.requiredModuleCount}`);
    console.log(`Explicit district extension modules: ${result.districtArchitectureReport.extensionModuleCount || 0}`);
    console.log("Missing files: 0");
    console.log("Undeclared files: 0");
    console.log("Dependency cycles: 0");
    console.log("Unapproved setup collisions: 0");
    console.log("Direct State.variables violations: 0");
    console.log("Raw domain .root() violations: 0");
    console.log("Semantic state API bypass violations: 0");
    console.log("Unmarked state record violations: 0");
    console.log("Semantic getter assignment violations: 0");
    console.log("Direct Math.random violations: 0");
    console.log("Legacy reputation facade violations: 0");
    console.log("Market registry violations: 0");
    console.log("Versioned namespace or file name violations: 0");
    console.log("Tab indentation violations: 0");
    console.log("Trailing whitespace violations: 0");
    console.log("Social dialogue style violations: 0");
    console.log("Duplicate translation-key violations: 0");
    console.log(`Declared runtime assets: ${assets.declared}`);
    console.log(`Referenced runtime assets: ${assets.referenced}`);
    console.log("Syntax errors: 0");
} catch (error) {
    console.error("JavaScript manifest validation failed.");
    console.error(error.message);
    process.exit(1);
}
