#!/usr/bin/env node
/*
 * Prepare the compiled game for distribution.
 *
 *   node src/build/package-game.mjs            -> dist/SoupirTheBastion-vX.Y.Z-web.zip (itch.io, web)
 *   node src/build/package-game.mjs --mobile D -> copy the game into a Capacitor www folder D
 *
 * Both read the output of build-game.bat (build/SoupirTheBastion.html, build/assets,
 * build/favicon.ico). The page is renamed index.html, which itch.io and Capacitor
 * both expect. Nothing else goes out: no .sha256, no development files.
 * Since the language packs, the game is a folder (HTML + assets/), not a single HTML.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readGameVersion } from "./javascript-tools.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(HERE, "..", "..");
const BUILD = path.join(PROJECT, "build");
const HTML = path.join(BUILD, "SoupirTheBastion.html");
const ASSETS = path.join(BUILD, "assets");
const FAVICON = path.join(BUILD, "favicon.ico");

function fail(message) {
    console.error(`ERREUR : ${message}`);
    process.exit(1);
}

function arg(name) {
    const index = process.argv.indexOf(`--${name}`);
    return index < 0 ? null : (process.argv[index + 1] || "");
}

function checkBuild(version) {
    if (!fs.existsSync(HTML)) fail(`${path.relative(PROJECT, HTML)} est absent. Lancez build-game.bat d'abord.`);
    if (!fs.existsSync(ASSETS)) fail("build/assets est absent. Lancez build-game.bat d'abord.");
    const html = fs.readFileSync(HTML, "utf8");
    const built = /GAME_VERSION\s*=\s*"([^"]+)"/.exec(html)?.[1];
    if (built !== version) {
        fail(`le build contient la version ${built || "inconnue"}, mais src/version.json indique ${version}. Relancez build-game.bat.`);
    }
    const packs = fs.existsSync(path.join(ASSETS, "i18n"))
        ? fs.readdirSync(path.join(ASSETS, "i18n")).filter(name => name.endsWith(".js")) : [];
    const inline = /SoupirLanguagePacks|languageDefinitions/.test(html) && packs.length === 0;
    if (!packs.length && !inline) fail("build/assets/i18n ne contient aucun pack de langue.");
    // Never ship a program with the language packs of another build: the game
    // would mix old English texts and markers it cannot read.
    const build = /BUILD_ID\s*=\s*"([^"]+)"/.exec(html)?.[1];
    for (const name of packs) {
        const head = fs.readFileSync(path.join(ASSETS, "i18n", name), "utf8");
        const packBuild = /\bbuild:\s*"([^"]+)"/.exec(head)?.[1];
        if (!build || packBuild !== build) {
            fail(`le pack ${name} (${packBuild || "sans empreinte"}) ne vient pas de la même compilation que le jeu (${build || "sans empreinte"}). Relancez build-game.bat.`);
        }
    }
    return packs;
}

function copyInto(target) {
    fs.mkdirSync(target, { recursive: true });
    fs.copyFileSync(HTML, path.join(target, "index.html"));
    if (fs.existsSync(FAVICON)) fs.copyFileSync(FAVICON, path.join(target, "favicon.ico"));
    fs.rmSync(path.join(target, "assets"), { recursive: true, force: true });
    fs.cpSync(ASSETS, path.join(target, "assets"), { recursive: true });
}

function sizeOf(target) {
    const stat = fs.statSync(target);
    if (!stat.isDirectory()) return stat.size;
    return fs.readdirSync(target).reduce((sum, name) => sum + sizeOf(path.join(target, name)), 0);
}

function zip(stageDir, entries, output) {
    fs.rmSync(output, { force: true });
    if (process.platform === "win32") {
        // bsdtar, shipped with Windows 10 and later, writes portable "/" paths.
        const tar = path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe");
        const result = spawnSync(tar, ["-a", "-c", "-f", output, ...entries], { cwd: stageDir, stdio: "inherit" });
        if (result.status !== 0) fail("la création du zip a échoué (tar.exe).");
        return;
    }
    const result = spawnSync("zip", ["-qr", output, ...entries], { cwd: stageDir, stdio: "inherit" });
    if (result.status !== 0) fail("la création du zip a échoué (zip).");
}

const version = readGameVersion();
const packs = checkBuild(version);
const mobile = arg("mobile");
const mb = bytes => `${(bytes / 1024 / 1024).toFixed(1)} Mo`;

if (mobile !== null) {
    const www = path.resolve(mobile || ".");
    const capacitorRoot = path.dirname(www);
    // Refuse anything that is not a Capacitor web folder: this replaces www/index.html and www/assets.
    if (!fs.existsSync(path.join(capacitorRoot, "capacitor.config.json"))) {
        fail(`${www} n'est pas le dossier www d'un projet Capacitor (capacitor.config.json introuvable à côté).`);
    }
    copyInto(www);
    console.log(`Jeu v${version} copié dans ${www} (${mb(sizeOf(www))}, packs : ${packs.join(", ") || "intégrés"}).`);
    process.exit(0);
}

const dist = path.join(PROJECT, "dist");
const stage = path.join(dist, "web");
fs.rmSync(stage, { recursive: true, force: true });
copyInto(stage);
const entries = ["index.html", "assets"].concat(fs.existsSync(path.join(stage, "favicon.ico")) ? ["favicon.ico"] : []);
const output = path.join(dist, `SoupirTheBastion-v${version}-web.zip`);
zip(stage, entries, output);
console.log(`Paquet web : ${path.relative(PROJECT, output)} (${mb(fs.statSync(output).size)}).`);
console.log(`Dossier prêt à tester : ${path.relative(PROJECT, stage)}${path.sep}index.html`);
console.log("Pour itch.io : envoyez le zip et cochez « This file will be played in the browser ».");
