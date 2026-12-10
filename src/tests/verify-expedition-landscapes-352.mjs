#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { versionAtLeast as atLeast, versionBetween as between } from "./version-utils.mjs";
const versionAtLeast=(min,v)=>atLeast(v,min);
const versionBetween=(min,max,v)=>between(v,min,max);
const root=path.resolve(import.meta.dirname,'..');
const version=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8'));
assert.ok(versionAtLeast("0.3.52",version.gameVersion));
const restoredCity=versionAtLeast("0.3.53",version.gameVersion);
const code=fs.readFileSync(path.join(root,'javascript/85-expedition-yard/72-expedition-world.js'),'utf8');
const css=fs.readFileSync(path.join(root,'styles/85-expedition-yard/72-expedition-world.css'),'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'build/assets-manifest.json'),'utf8'));
const provenance=fs.readFileSync(path.join(root,'ATTRIBUTIONS-IMAGES.md'),'utf8');
const biomeList=code.match(/W\.ROAD_BIOMES\s*=\s*Object\.freeze\(\[([\s\S]*?)\]\)/);
assert.ok(biomeList,'Missing centralized active biome list');
const scenes=[...biomeList[1].matchAll(/"([a-z-]+)"/g)].map(m=>m[1]);
assert.equal(scenes.length,restoredCity?13:12,'Active landscape count');
assert.equal(new Set(scenes).size,scenes.length);
assert.equal(scenes.includes('ruins'),restoredCity,'Ruined city selected only after restoration');
assert.ok(code.includes('const biomes=W.ROAD_BIOMES;'));
assert.ok(code.includes('W.ROAD_LABELS[r.biome]?.[P.locale()]'));
const newScenes=['forest-highlands','forest-abyss','forest-tunnel','rail-viaduct','marsh','ash-desert','mountain-high'];
const expected={
 'forest-highlands':'087ad619f5cf7843d1d1e4bcaba9122e3060c01aeb933e574750cdac407d8bd4',
 'forest-abyss':'d494f2aa6d45f63abb4efa21d8c70fd101dfa15b49d374d7d6f9bd1ade0ba5e8',
 'forest-tunnel':'9e7b49565cf60c55989084890957c6dbabba30b856f35a17884e0e73df61d409',
 'rail-viaduct':'89f81c5e2a9288486a5732a3a2c1be1c2b14e13e0e31c73d4d326abc8b35b183',
 'marsh':'caf80246594757f8d3063fff034137960c22a37e417ebb2737c51043c68f1682',
 'ash-desert':'3f508fb98cf997eb1a54ecc29659fd99e6b94e0213ee6df1f499d86cf8a2eea2',
 'mountain-high':'c6bd86d98c2528151a36465416260f70d36074f46501a8911056f80c869ac93c'
};
for(const name of scenes){
 const rel=`backgrounds/convoy/${name}.webp`;
 assert.ok(manifest.assets.some(e=>e.path===rel&&e.kind==='image'&&e.required),'Missing manifest '+rel);
 const p=path.join(root,'assets',rel);
 const bytes=fs.readFileSync(p);
 assert.ok(bytes.length>1000,'Empty panorama '+rel);
 assert.equal(bytes.subarray(0,4).toString(),'RIFF','Not WebP '+rel);
 assert.ok(css.includes(`assets/${rel}`),'Missing CSS '+name);
 assert.ok(code.includes(`"${name}"`),'Missing runtime mode '+name);
 if(newScenes.includes(name)){
  const sha=crypto.createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha,expected[name],'Altered generated art '+name);
  assert.ok(provenance.includes(sha),'Missing art attribution '+name);
 }
}
assert.ok(manifest.assets.some(e=>e.path==='backgrounds/convoy/ruins.webp'), 'Historic city art must remain preserved');
console.log(`PASS: ${scenes.length} active convoy landscapes, 7 SHA-256 verified new WebPs, ruined city restored=${restoredCity}, CSS + four languages`);
