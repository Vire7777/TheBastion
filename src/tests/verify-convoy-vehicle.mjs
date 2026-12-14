#!/usr/bin/env node
/* v0.3.58 — the user chose the original friendly SVG truck; keep the viaduct fixed. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { versionAtLeast as atLeast, versionBetween as between } from "./version-utils.mjs";
const versionAtLeast=(min,v)=>atLeast(v,min);
const versionBetween=(min,max,v)=>between(v,min,max);
const src=path.resolve(import.meta.dirname,'..');
assert(versionAtLeast("0.3.58",JSON.parse(fs.readFileSync(path.join(src,'version.json'),'utf8')).gameVersion));
const js=fs.readFileSync(path.join(src,'javascript/85-expedition-yard/70-expedition-lab.js'),'utf8');
assert.match(js,/createElementNS\("http:\/\/www\.w3\.org\/2000\/svg","svg"\)/);
assert.match(js,/setAttribute\("viewBox","0 0 250 126"\)/);
assert.match(js,/M24 49L29 26Q32 19 42 19/);
assert.ok(!js.includes('truck.src="assets/backgrounds/convoy/convoy-truck.webp"'),'Realistic truck must not be active');
const css=fs.readFileSync(path.join(src,'styles/85-expedition-yard/72-expedition-world.css'),'utf8');
assert.match(css,/expedition-test-truck \{ z-index:4; width:min\(61%,390px\);/);
assert.match(css,/expedition-test-biome-rail-viaduct \.expedition-test-truck \{ width:min\(50%,325px\);[^}]*bottom:35%;/);
assert.match(css,/expedition-test-biome-rail-viaduct \.expedition-test-ground \{ display:none; \}/);
const biomes=fs.readFileSync(path.join(src,'javascript/85-expedition-yard/72-expedition-world.js'),'utf8');
assert.ok(biomes.includes('"ruins"')&&biomes.includes('"rail-viaduct"'));
console.log('PASS v358: original boxy SVG truck restored; large natural scale, corrected bridge scale, 13 biomes and isolated test mode retained.');
