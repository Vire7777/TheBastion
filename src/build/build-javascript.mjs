#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { compileLivingStories } from "./build-living-stories.mjs";
import { loadAndValidateManifest, writeBundle, DEFAULT_MANIFEST_PATH } from "./javascript-tools.mjs";
import { planLanguagePacks, createLanguagePack, createHeadPreloader } from "./language-packs.mjs";

const args = process.argv.slice(2);
let manifestPath = DEFAULT_MANIFEST_PATH;
let outputOverride = null;
let packDirectory = null;
let headOutput = null;
for (let index = 0; index < args.length; index += 1) {
    if (args[index] === "--manifest") {
        manifestPath = path.resolve(args[index + 1] || "");
        index += 1;
    } else if (args[index] === "--output") {
        outputOverride = args[index + 1] || "";
        index += 1;
    } else if (args[index] === "--language-packs") {
        packDirectory = path.resolve(args[index + 1] || "");
        index += 1;
    } else if (args[index] === "--head") {
        headOutput = path.resolve(args[index + 1] || "");
        index += 1;
    } else {
        console.error(`Unknown argument: ${args[index]}`);
        process.exit(2);
    }
}

try {
    if (manifestPath === DEFAULT_MANIFEST_PATH) compileLivingStories({ quiet: true });
    const validation = loadAndValidateManifest(manifestPath);
    /* Developer-only option. Default public builds omit DEBUG entirely from the
     * Settings menu, even when an older browser has soupirDebug=true stored. */
    const developerTools = process.env.BASTION_DEV_TOOLS === "1";
    /* --language-packs DIR: French, Spanish and Hungarian texts go to
     * DIR/<code>.js and are loaded on demand. Without it, one full bundle. */
    const split = packDirectory ? planLanguagePacks(validation) : null;
    const result = writeBundle(validation, outputOverride, { developerTools, split });
    if (split) {
        fs.mkdirSync(packDirectory, { recursive: true });
        for (const language of split.languages) {
            const pack = createLanguagePack(validation, split, language);
            fs.writeFileSync(path.join(packDirectory, `${language}.js`), pack, "utf8");
            console.log(`Language pack ${language}: ${split.modulesByLanguage[language].length} modules, ${Buffer.byteLength(pack, "utf8")} bytes`);
        }
        if (headOutput) fs.writeFileSync(headOutput, createHeadPreloader(validation, split), "utf8");
    }
    console.log("Deterministic JavaScript bundle created.");
    console.log(`Modules: ${validation.moduleSources.length}`);
    console.log(`Output: ${result.outputPath}`);
    console.log(`Bytes: ${result.bytes}`);
    console.log(`SHA-256: ${result.bundleHash}`);
} catch (error) {
    console.error("JavaScript build failed.");
    console.error(error.message);
    process.exit(1);
}
