import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ASSET_MANIFEST_PATH = path.join(HERE, "assets-manifest.json");

function walk(directory, extensions) {
    const out = [];
    if (!fs.existsSync(directory)) return out;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const absolute = path.join(directory, entry.name);
        if (entry.isDirectory()) out.push(...walk(absolute, extensions));
        else if (!extensions || extensions.has(path.extname(entry.name).toLowerCase())) out.push(absolute);
    }
    return out;
}

export function loadAssetManifest(manifestPath = DEFAULT_ASSET_MANIFEST_PATH) {
    let manifest;
    try {
        manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    } catch (error) {
        throw new Error(`Unable to read assets manifest ${manifestPath}: ${error.message}`);
    }
    if (!manifest || manifest.manifestVersion !== 1) throw new Error("Unsupported or missing assets manifestVersion; expected 1.");
    if (manifest.assetRoot !== "assets") throw new Error("assets-manifest.json assetRoot must be 'assets'.");
    if (!Array.isArray(manifest.assets)) throw new Error("assets-manifest.json assets must be an array.");
    const seen = new Set();
    for (const entry of manifest.assets) {
        const value = String(entry && entry.path || "").replace(/\\/g, "/");
        if (!value || value.startsWith("/") || value.includes("..")) throw new Error(`Invalid asset manifest path: ${value || "missing"}`);
        if (seen.has(value)) throw new Error(`Duplicate asset manifest path: ${value}`);
        seen.add(value);
        if (entry.required !== true && entry.required !== false) throw new Error(`Asset ${value} must declare required as true or false.`);
    }
    return manifest;
}

export function collectSourceAssetReferences(srcRoot) {
    const references = new Set();
    const pattern = /assets\/[A-Za-z0-9_./ -]+\.(?:webp|png|jpg|jpeg|gif|svg|mp3|ogg|wav|m4a|woff2?|ttf)/g;
    for (const [folder, extensions] of [["javascript", new Set([".js"])], ["passages", new Set([".twee"])], ["styles", new Set([".css"])]] ) {
        for (const file of walk(path.join(srcRoot, folder), extensions)) {
            const source = fs.readFileSync(file, "utf8");
            for (const match of source.matchAll(pattern)) references.add(match[0].replace(/^assets\//, ""));
        }
    }
    return [...references].sort();
}

export function validateAssetManifestAgainstSources(srcRoot, manifest = loadAssetManifest()) {
    const declared = new Set(manifest.assets.map(entry => entry.path));
    const referenced = collectSourceAssetReferences(srcRoot);
    const undeclared = referenced.filter(asset => !declared.has(asset));
    const staleRequired = manifest.assets.filter(entry => entry.required && !referenced.includes(entry.path)).map(entry => entry.path);
    if (undeclared.length || staleRequired.length) {
        const errors = [];
        if (undeclared.length) errors.push(`Source references undeclared assets: ${undeclared.join(", ")}`);
        if (staleRequired.length) errors.push(`Required manifest assets are no longer referenced: ${staleRequired.join(", ")}`);
        throw new Error(errors.join("\n"));
    }
    return { declared: declared.size, referenced: referenced.length };
}

export function validateAssetDirectory(directory, manifest = loadAssetManifest()) {
    if (!directory || !fs.existsSync(directory) || !fs.statSync(directory).isDirectory()) throw new Error(`Assets directory does not exist: ${directory}`);
    const missing = manifest.assets.filter(entry => entry.required && !fs.existsSync(path.join(directory, entry.path))).map(entry => entry.path);
    if (missing.length) throw new Error(`Required assets are missing from ${directory}: ${missing.join(", ")}`);
    return { required: manifest.assets.filter(entry => entry.required).length, present: manifest.assets.filter(entry => fs.existsSync(path.join(directory, entry.path))).length };
}

/**
 * Assemble a complete runtime asset tree without requiring legacy build/assets
 * or project/assets copies to be updated by hand.  The archive's src/assets
 * is always the baseline; a caller-supplied assets directory can override
 * individual entries (for example, customised background illustrations).
 *
 * Asset assembly happens in a staging directory so a failed validation does
 * not destroy the last successful build/assets directory.  Also safe if the
 * supplied override directory is itself the existing output/assets folder.
 */
export function assembleRuntimeAssets(bundledAssets, overrideAssets, destination, manifest = loadAssetManifest()) {
    const bundled = path.resolve(String(bundledAssets || ""));
    const override = overrideAssets ? path.resolve(String(overrideAssets)) : null;
    const target = path.resolve(String(destination || ""));
    if (!fs.existsSync(bundled) || !fs.statSync(bundled).isDirectory()) {
        throw new Error(`Bundled assets directory does not exist: ${bundled}`);
    }
    if (override && (!fs.existsSync(override) || !fs.statSync(override).isDirectory())) {
        throw new Error(`Assets override directory does not exist: ${override}`);
    }
    if (target === bundled) throw new Error("Refusing to overwrite the bundled src/assets directory.");
    const temporaryParent = fs.mkdtempSync(path.join(path.dirname(target), ".bastion-assets-"));
    const stagedAssets = path.join(temporaryParent, "assets");
    try {
        fs.cpSync(bundled, stagedAssets, { recursive: true });
        if (override && override !== bundled) {
            fs.cpSync(override, stagedAssets, { recursive: true, force: true });
        }
        // Images may be customised in a legacy assets directory, but recordings
        // deliberately bundled with this SRC must win over stale external audio.
        // Otherwise the player's older APK can quietly replay rejected sounds.
        const suppliedAudio = path.join(bundled, "audio");
        if (fs.existsSync(suppliedAudio)) {
            fs.cpSync(suppliedAudio, path.join(stagedAssets, "audio"), { recursive: true, force: true });
        }
        // Remove the rejected synthetic tracks even when a legacy assets folder
        // contains the older generated OGGs. They must not reach the APK again.
        const retired = new Set([
            "music-intro.ogg", "music-ashes.ogg", "music-debts.ogg",
            "music-frail.ogg", "music-silence.ogg", "infirmary-cough.ogg",
            "music-intervention.ogg", "music-decoherence.ogg", "music-balefire.ogg"
        ]);
        const audioDirectory = path.join(stagedAssets, "audio");
        if (fs.existsSync(audioDirectory)) {
            for (const file of fs.readdirSync(audioDirectory)) {
                if (file.startsWith("district-") && file.endsWith(".ogg") || retired.has(file)) {
                    fs.rmSync(path.join(audioDirectory, file), { force: true });
                }
            }
        }
        const report = validateAssetDirectory(stagedAssets, manifest);
        fs.rmSync(target, { recursive: true, force: true });
        fs.renameSync(stagedAssets, target);
        return { ...report, bundled, override: override !== bundled ? override : null, destination: target };
    } finally {
        fs.rmSync(temporaryParent, { recursive: true, force: true });
    }
}
