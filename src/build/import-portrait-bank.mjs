#!/usr/bin/env node
/*
 * Import the resident portrait bank.
 *
 *   node src/build/import-portrait-bank.mjs [path/to/catalogue.json]
 *
 * Reads src/reference/portraits/catalogue.json (default). Images can already
 * be in src/assets/portraits/bank/<group>/ or supplied beside the catalogue at
 * their listed paths. Copies supplied images into the game, declares the
 * assets, and writes src/javascript/50-npc/07-npc-portrait-bank.js:
 * one frozen entry per portrait with the sex, age, social rank and visible
 * appearance (skin, eyes, hair colour, hair length, facial mark) read from the
 * catalogue's descriptions. Run it again whenever the bank grows.
 *
 * Each description is read in French ("signesVisuelsPrevus"/"signesVisuels")
 * and, when present, in the English phototype prompt ("consigne"). A field
 * that cannot be read is left null: the game then keeps a random value for
 * it. Unread fields are listed at the end so they can be fixed by hand.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");
const ROOT = path.resolve(SRC, "..");
const CATALOGUE = path.resolve(process.argv[2] || path.join(SRC, "reference", "portraits", "catalogue.json"));
const BANK_DIR = path.dirname(CATALOGUE);
const ASSET_DIR = path.join(SRC, "assets", "portraits", "bank");
const DATA_FILE = path.join(SRC, "javascript", "50-npc", "07-npc-portrait-bank.js");
const MANIFEST = path.join(HERE, "assets-manifest.json");
const ATTRIBUTIONS = path.join(SRC, "ATTRIBUTIONS-IMAGES.md");

const GROUPS = { "enfants": "child", "adolescents": "teen", "adultes-bas": "lower", "adultes-hauts": "upper" };
/* Residents are women or men. A portrait catalogued with another sex is
   imported only if SEX_ON_IMAGE says how it reads; otherwise it is skipped. */
const SEXES = { male: "male", female: "female" };
const SEX_ON_IMAGE = {
    "adultes-bas-005": "female",
    "adultes-bas-031": "female",
    "adultes-bas-054": "female",
    "adultes-bas-081": "female",
    "adultes-bas-108": "male",
    "adultes-bas-135": "female",
    "adultes-bas-162": "male",
    "adultes-bas-189": "male",
    "adultes-hauts-027": "female"
};

const norm = value => String(value || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const first = (text, rules) => {
    let best = null;
    for (const [pattern, value] of rules) {
        const match = pattern.exec(text);
        if (match && (!best || match.index < best.index)) best = { index: match.index, value };
    }
    return best ? best.value : null;
};

/* Order matters inside each list only for ties; the earliest match in the
   text wins, so "cheveux chatain fonce" beats a later "brun". */
function readSkin(fr, en) {
    return first(fr, [
        [/peau (tres )?pale/, "veryLight"], [/peau (claire|rosee)/, "light"],
        [/peau mate foncee/, "dark"], [/teint olive/, "olive"], [/teint dore/, "olive"], [/peau mate/, "olive"],
        [/(peau|teint) brun moyen/, "brown"], [/teint brun olive/, "olive"], [/peau brun clair/, "olive"],
        [/peau brune/, "dark"], [/peau (sombre|noire)/, "dark"]
    ]) || first(en, [
        [/pale[^,.]* skin/, "veryLight"], [/(fair|light)[^,.]* skin/, "light"],
        [/(olive|tan|golden)[^,.]* skin/, "olive"], [/medium brown skin/, "brown"],
        [/(deep|rich|dark)[^,.]* (skin|complexion)/, "dark"]
    ]) || (/taches de rousseur/.test(fr) ? "light" : null);
}

function readEyes(fr, en) {
    return first(fr, [
        [/yeux gris/, "grey"], [/yeux bleus/, "blue"], [/yeux verts/, "green"],
        [/yeux (noisette|ambres)/, "hazel"], [/yeux (brun fonce|sombres|fonces|noirs)/, "darkBrown"],
        [/yeux (bruns|marron)/, "brown"]
    ]) || first(en, [
        [/gr[ae]y[^,.]* eyes/, "grey"], [/blue eyes/, "blue"], [/green eyes/, "green"],
        [/(hazel|amber)[^,.]* eyes/, "hazel"], [/dark brown eyes/, "darkBrown"], [/brown eyes/, "brown"]
    ]);
}

function readHairColour(fr, en) {
    if (/grisonn|argent|cheveux gris|cheveux blancs/.test(fr)) return /cheveux blancs/.test(fr) ? "white" : "grey";
    return first(fr, [
        [/chatain fonce/, "darkBrown"], [/boucles sombres|cheveux sombres/, "darkBrown"],
        [/cheveux (noirs|crepus noirs)/, "black"], [/cheveux roux/, "red"], [/auburn/, "auburn"],
        [/blond/, "blond"], [/cheveux (chatains|brun clair|bruns)/, "brown"], [/cheveux fonces/, "darkBrown"]
    ]) || first(en, [
        [/dark (chestnut|brown)[^,.]* hair|dark[^,.]* curls/, "darkBrown"], [/black/, "black"],
        [/copper|ginger|red hair/, "red"], [/auburn/, "auburn"], [/blond/, "blond"],
        [/(chestnut|brown) hair/, "brown"]
    ]);
}

function readHairLength(fr, en) {
    return first(fr, [
        [/rase/, "shaved"], [/cheveux ras\b/, "veryShort"], [/coupes court/, "veryShort"],
        [/meche sur le cote/, "short"], [/cheveux courts/, "short"], [/longueur moyenne/, "ears"],
        [/raie/, "ears"], [/attaches a la nuque/, "long"], [/ramenes en arriere|attaches/, "shoulders"],
        [/cheveux longs/, "long"]
    ]) || first((/hair cut:([^.]*)/.exec(en) || [, ""])[1], [
        [/shaved/, "shaved"], [/very short|close-cropped|cropped above/, "veryShort"], [/short/, "short"],
        [/ear to jaw|middle-length|side part|parting/, "ears"], [/shoulder|kept back|tie\b/, "shoulders"], [/long/, "long"]
    ]);
}

function readMark(fr) {
    return first(fr, [
        [/brulure/, "burnScar"], [/cicatrice/, "facialScar"], [/nez (casse|tordu|de travers)/, "crookedNose"],
        [/oreille (abimee|dechiree|mutilee)/, "damagedEar"], [/tache de naissance|tache de vin/, "birthmark"],
        [/tatouage/, "tattoo"], [/acide/, "acidScars"]
    ]);
}

/* The first four portraits only have a short French description. These
   values were read on the images themselves; they only fill fields the
   catalogue leaves unsaid. */
const SEEN_ON_IMAGE = {
    "enfants-001": { hairLength: "short" },
    "adolescents-001": { skinTone: "brown" },
    "adultes-bas-001": { skinTone: "light" },
    "adultes-hauts-001": { skinTone: "olive", hairLength: "shoulders" },
    "adultes-bas-029": { skinTone: "brown", hairColor: "black" },
    "adolescents-009": { hairColor: "black" }
};

const sha256 = file => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

const catalogue = JSON.parse(fs.readFileSync(CATALOGUE, "utf8"));
if (!Array.isArray(catalogue.portraits)) throw new Error(`${CATALOGUE}: no "portraits" array.`);

const gaps = [];
const entries = [];
const ids = new Set();
for (const portrait of catalogue.portraits) {
    const group = GROUPS[portrait.groupe];
    const sex = SEXES[portrait.sexe] || SEX_ON_IMAGE[portrait.id];
    if (!sex) { gaps.push(`${portrait.id}: skipped, sex "${portrait.sexe}" is not used in the game`); continue; }
    const age = Math.round(Number(portrait.ageApproximatif));
    if (!group || !sex || !Number.isFinite(age)) throw new Error(`Portrait ${portrait.id}: unknown group, sex or age.`);
    if (ids.has(portrait.id)) throw new Error(`Duplicate portrait id ${portrait.id}.`);
    ids.add(portrait.id);
    const relative = `portraits/bank/${portrait.groupe}/${path.basename(portrait.fichier)}`;
    const destination = path.join(ASSET_DIR, portrait.groupe, path.basename(portrait.fichier));
    const supplied = path.join(BANK_DIR, portrait.fichier);
    const source = fs.existsSync(supplied) ? supplied : destination;
    if (!fs.existsSync(source)) throw new Error(`Portrait ${portrait.id}: missing file at ${supplied} or ${destination}.`);
    const hash = sha256(source);
    if (portrait.sha256 && hash !== portrait.sha256) throw new Error(`Portrait ${portrait.id}: file does not match its sha256.`);

    const fr = norm(portrait.signesVisuelsPrevus || portrait.signesVisuels);
    const en = norm(portrait.consigne);
    const appearance = {
        skinTone: readSkin(fr, en),
        eyeColor: readEyes(fr, en),
        hairColor: readHairColour(fr, en),
        hairLength: readHairLength(fr, en),
        distinguishingFeature: readMark(fr)
    };
    for (const [field, value] of Object.entries(SEEN_ON_IMAGE[portrait.id] || {})) {
        if (appearance[field] === null) appearance[field] = value;
    }
    for (const [field, value] of Object.entries(appearance)) {
        if (value === null && field !== "distinguishingFeature") gaps.push(`${portrait.id}: ${field}`);
    }
    if (source !== destination) {
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.copyFileSync(source, destination);
    }
    entries.push({ id: portrait.id, group, sex, age, file: `assets/${relative}`, appearance,
        provenance: portrait.provenance || "OpenAI", hash });
}

entries.sort((a, b) => a.id.localeCompare(b.id));
const lines = entries.map(({ provenance, hash, ...entry }) => `    ${JSON.stringify(entry)}`);
fs.writeFileSync(DATA_FILE, `"use strict";
/*
 * SOUPIR: The Bastion
 * Resident portrait bank (${entries.length} portraits).
 *
 * GENERATED by src/build/import-portrait-bank.mjs from
 * src/reference/portraits/catalogue.json by default. Do not edit by hand: fix the
 * catalogue or the importer, then run the importer again.
 *
 * group: child (under 13), teen (13-17), lower (adults of the lower
 * districts), upper (adults of the upper district). A null appearance field
 * means the catalogue did not say; the resident keeps a random value.
 */
setup.NPCPortraitBank = Object.freeze([
${lines.join(",\n")}
].map(entry => Object.freeze({ ...entry, appearance: Object.freeze(entry.appearance) })));
`);

const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
manifest.assets = manifest.assets.filter(asset => !asset.path.startsWith("portraits/"));
for (const entry of entries) manifest.assets.push({ path: entry.file.replace(/^assets\//, ""), kind: "image", required: true });
fs.writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

/* Every shipped image keeps its identity hash in ATTRIBUTIONS-IMAGES.md. */
const START = "<!-- portrait-bank:start -->";
const END = "<!-- portrait-bank:end -->";
const table = [START, "", "### Banque de portraits des habitants (générée par src/build/import-portrait-bank.mjs)", "",
    "| Fichier | Source | SHA-256 |", "|---|---|---|",
    ...entries.map(entry => `| \`${entry.file}\` | Portrait généré (${entry.provenance}) pour SOUPIR, banque de portraits fournie par le créateur | \`${entry.hash}\` |`),
    "", END].join("\n");
let attributions = fs.readFileSync(ATTRIBUTIONS, "utf8");
attributions = attributions.includes(START)
    ? attributions.slice(0, attributions.indexOf(START)) + table + attributions.slice(attributions.indexOf(END) + END.length)
    : `${attributions.replace(/\s*$/, "")}\n\n${table}\n`;
fs.writeFileSync(ATTRIBUTIONS, attributions);

const count = group => entries.filter(entry => entry.group === group).length;
console.log(`Portrait bank: ${entries.length} portraits (children ${count("child")}, teens ${count("teen")}, lower adults ${count("lower")}, upper adults ${count("upper")}).`);
console.log(`Written ${path.relative(ROOT, DATA_FILE)}; images in ${path.relative(ROOT, ASSET_DIR)}.`);
if (gaps.length) console.log(`Fields not read from the catalogue (kept random in game):\n  ${gaps.join("\n  ")}`);
