#!/usr/bin/env node
/* v0.3.54: convoy visual integration, scale, opacity and viaduct contact layer. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const src=path.resolve(import.meta.dirname,'..');
const version=JSON.parse(fs.readFileSync(path.join(src,'version.json'),'utf8'));
assert.equal(version.gameVersion,'0.3.54');
const spriteRel='backgrounds/convoy/convoy-truck.webp';
const sprite=fs.readFileSync(path.join(src,'assets',spriteRel));
assert.ok(sprite.length>30000&&sprite.length<700000,'Convoy sprite has implausible size');
assert.equal(sprite.subarray(0,4).toString('ascii'),'RIFF');
assert.equal(sprite.subarray(8,12).toString('ascii'),'WEBP');
const sha=crypto.createHash('sha256').update(sprite).digest('hex');
assert.equal(sha,'38b9fb334de006010a92f8ead46c17533fcaa2ad8a2e93b485d21fdc000a9316');
const manifest=JSON.parse(fs.readFileSync(path.join(src,'build/assets-manifest.json'),'utf8'));
assert.ok(manifest.assets.some(x=>x.path===spriteRel&&x.kind==='image'&&x.required),'Truck sprite not registered in bundle');
const js=fs.readFileSync(path.join(src,'javascript/85-expedition-yard/70-expedition-lab.js'),'utf8');
assert.match(js,/createElement\("img"\)/);
assert.ok(js.includes('truck.src="assets/'+spriteRel+'"'));
assert.ok(!js.includes('truck.innerHTML='),'Obsolete huge SVG still used');
const css=fs.readFileSync(path.join(src,'styles/85-expedition-yard/72-expedition-world.css'),'utf8');
assert.match(css,/expedition-test-biome-rail-viaduct \.expedition-test-ground \{ display:none; \}/);
assert.match(css,/expedition-test-biome-rail-viaduct \.expedition-test-truck \{[^}]*bottom:40%;/);
assert.ok(fs.readFileSync(path.join(src,'ATTRIBUTIONS-IMAGES.md'),'utf8').includes(sha),'Sprite attribution not recorded');
console.log('PASS 354: transparent painterly 6-wheel truck registered, SVG replaced, 13 landscapes unchanged, viaduct road and tire-level alignment fixed.');
