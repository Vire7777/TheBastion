// Optional minification of the JavaScript bundle and language packs
// (BASTION_MINIFY=1, used by package-game.bat).
//
// Only whitespace and comments are removed: names are kept, so behaviour is
// unchanged, setup.* namespaces stay readable in the console and error
// messages still name the real functions. About -18 % on the main bundle.
//
// esbuild is a development dependency of the project (package.json at the
// root): run `npm install` once in the project folder.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

export function loadEsbuild(projectRoot) {
    const require = createRequire(path.join(projectRoot, "package.json"));
    try {
        return require("esbuild");
    } catch (error) {
        throw new Error("esbuild est introuvable. Lancez une fois `npm install` à la racine du projet.");
    }
}

export function minifySource(esbuild, source) {
    return esbuild.transformSync(source, {
        minifyWhitespace: true,
        minifySyntax: false,
        minifyIdentifiers: false,
        legalComments: "none",
        charset: "utf8"
    }).code;
}

export function minifyFiles(files, projectRoot) {
    const esbuild = loadEsbuild(projectRoot);
    let before = 0;
    let after = 0;
    for (const file of files) {
        const source = fs.readFileSync(file, "utf8");
        const output = minifySource(esbuild, source);
        before += Buffer.byteLength(source, "utf8");
        after += Buffer.byteLength(output, "utf8");
        fs.writeFileSync(file, output, "utf8");
    }
    return { before, after };
}
