#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { loadAssetManifest, validateAssetManifestAgainstSources, assembleRuntimeAssets } from "./asset-tools.mjs";
import { auditAudioRights } from "./check-audio-rights.mjs";
import { minifyFiles } from "./minify.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");
const PROJECT = path.resolve(SRC, "..");

const args = process.argv.slice(2);
const options = {
    tweego: process.env.TWEEGO_BIN || "",
    storyformats: process.env.TWEGO_PATH || "",
    output: path.resolve(PROJECT, "build", "SoupirTheBastion.html"),
    assets: process.env.BASTION_ASSETS_DIR || path.join(SRC, "assets"),
    favicon: process.env.BASTION_FAVICON || path.join(SRC, "favicon.ico")
};
for (let index = 0; index < args.length; index += 1) {
    const key = args[index];
    const value = args[index + 1];
    if (key === "--tweego") options.tweego = path.resolve(value || "");
    else if (key === "--storyformats") options.storyformats = path.resolve(value || "");
    else if (key === "--output") options.output = path.resolve(value || "");
    else if (key === "--assets") options.assets = path.resolve(value || "");
    else if (key === "--favicon") options.favicon = path.resolve(value || "");
    else {
        console.error(`Unknown or incomplete argument: ${key}`);
        process.exit(2);
    }
    index += 1;
}

function run(command, commandArgs, env = {}) {
    const result = spawnSync(command, commandArgs, {
        cwd: PROJECT,
        env: { ...process.env, ...env },
        encoding: "utf8",
        stdio: "inherit"
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`${path.basename(command)} exited with ${result.status}`);
}

function resolveAssetsSource(source) {
    if (!source) return null;
    if (!fs.existsSync(source)) throw new Error(`Assets source does not exist: ${source}`);
    const nested = path.join(source, "assets");
    return fs.existsSync(nested) && fs.statSync(nested).isDirectory() ? nested : source;
}

try {
    if (!options.tweego) throw new Error("Tweego is required. Pass --tweego <path> or set TWEEGO_BIN.");
    if (!fs.existsSync(options.tweego)) throw new Error(`Tweego binary does not exist: ${options.tweego}`);
    if (options.storyformats && !fs.existsSync(options.storyformats)) throw new Error(`Story formats directory does not exist: ${options.storyformats}`);

    run(process.execPath, [path.join(SRC, "build", "validate-book-library.mjs")]);
    const assetManifest = loadAssetManifest();
    validateAssetManifestAgainstSources(SRC, assetManifest);
    const commercialRelease = process.env.BASTION_COMMERCIAL_RELEASE === "1";
    const rights = auditAudioRights({ commercial: commercialRelease });
    if (!rights.ok) throw new Error(`Audio rights preflight failed: ${rights.errors.join(" | ")}. Unresolved assets: ${rights.blocked.map(item => item.file).join(", ")}`);
    console.log(`Audio audit: ${rights.verified}/${rights.total} documented source licences, ${rights.blocked.length} unresolved/restricted. ${commercialRelease ? "Commercial preflight accepted." : "Development build only until cleared."}`);

    const outputDir = path.dirname(options.output);
    fs.mkdirSync(outputDir, { recursive: true });
    // The bundle is an intermediate file: Tweego inlines it into the HTML, so
    // it is kept out of the distributable folder.
    const cacheDir = path.join(PROJECT, ".cache");
    fs.mkdirSync(cacheDir, { recursive: true });
    const bundle = path.join(cacheDir, "the-bastion.js");
    /* BASTION_INLINE_LANGUAGES=1 keeps the four languages in the HTML (single
     * file, browser tests that copy the HTML alone). By default French,
     * Spanish and Hungarian become assets/i18n/<code>.js language packs. */
    const inlineLanguages = process.env.BASTION_INLINE_LANGUAGES === "1";
    const packCache = path.join(cacheDir, "i18n");
    const headFile = path.join(cacheDir, "head.html");
    fs.rmSync(packCache, { recursive: true, force: true });
    fs.rmSync(headFile, { force: true });

    run(process.execPath, [path.join(SRC, "build", "validate-javascript.mjs")]);
    run(process.execPath, [path.join(SRC, "build", "audit-event-routes.mjs")]);
    run(process.execPath, [path.join(SRC, "build", "build-javascript.mjs"), "--output", bundle,
        ...(inlineLanguages ? [] : ["--language-packs", packCache, "--head", headFile])]);
    /* BASTION_MINIFY=1 (package-game.bat): strip whitespace and comments from
     * the bundle and the packs. Names are kept; see build/minify.mjs. */
    if (process.env.BASTION_MINIFY === "1") {
        const packFiles = fs.existsSync(packCache)
            ? fs.readdirSync(packCache).filter(name => name.endsWith(".js")).map(name => path.join(packCache, name)) : [];
        const { before, after } = minifyFiles([bundle, ...packFiles], PROJECT);
        console.log(`Minified JavaScript: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`);
    }

    // Legacy Windows build commands may explicitly point at PROJECT/assets,
    // which contains the old illustrations but not the newer OGG soundtracks.
    // Always start with complete src/assets, then overlay the requested custom
    // assets if any.  Validate the merged tree, not the incomplete override.
    const bundledAssets = resolveAssetsSource(path.join(SRC, "assets"));
    const assetsSource = options.assets ? resolveAssetsSource(options.assets) : null;
    const assembledAssets = assembleRuntimeAssets(
        bundledAssets, assetsSource, path.join(outputDir, "assets"), assetManifest
    );
    console.log(`Runtime assets staged: ${assembledAssets.present} files -> ${assembledAssets.destination}`);
    // A custom --assets overlay must never silently replace reviewed audio in a
    // commercial bundle. Compare the final staged bytes, not only src/assets.
    if (commercialRelease) {
        const staged = auditAudioRights({ commercial: true, audioDirectory: path.join(assembledAssets.destination, "audio") });
        if (!staged.ok) throw new Error(`Staged commercial audio rights check failed: ${staged.errors.join(" | ")}`);
    }
    if (assembledAssets.override) {
        console.log(`Custom assets overlaid from ${assembledAssets.override}; missing files supplied by bundled src/assets.`);
    }

    if (options.favicon) {
        if (!fs.existsSync(options.favicon)) throw new Error(`Favicon does not exist: ${options.favicon}`);
        fs.copyFileSync(options.favicon, path.join(outputDir, "favicon.ico"));
    }

    const tweegoArgs = [
        "-f", "sugarcube-2",
        "-o", options.output,
        ...(inlineLanguages ? [] : ["--head", headFile]),
        path.join(SRC, "passages"),
        path.join(SRC, "styles"),
        bundle
    ];
    run(options.tweego, tweegoArgs, options.storyformats ? { TWEGO_PATH: options.storyformats } : {});

    // Only once Tweego has succeeded: a failed build must not leave the previous
    // HTML next to new language packs.
    const packDestination = path.join(outputDir, "assets", "i18n");
    fs.rmSync(packDestination, { recursive: true, force: true });
    if (!inlineLanguages) {
        fs.mkdirSync(packDestination, { recursive: true });
        for (const file of fs.readdirSync(packCache)) fs.copyFileSync(path.join(packCache, file), path.join(packDestination, file));
        console.log(`Language packs: ${fs.readdirSync(packDestination).join(", ")} -> ${packDestination}`);
    }

    const bytes = fs.readFileSync(options.output);
    const hash = crypto.createHash("sha256").update(bytes).digest("hex");
    fs.writeFileSync(`${options.output}.sha256`, `${hash}  ${path.basename(options.output)}\n`, "utf8");
    console.log("Full Tweego story build completed.");
    console.log(`Output: ${options.output}`);
    console.log(`SHA-256: ${hash}`);
} catch (error) {
    console.error("Full story build failed.");
    console.error(error.message);
    process.exit(1);
}
