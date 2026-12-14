#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import { versionAtLeast as atLeast, versionBetween as between } from "../../version-utils.mjs";
const versionAtLeast=(min,v)=>atLeast(v,min);
const versionBetween=(min,max,v)=>between(v,min,max);
const src=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const report=JSON.parse(fs.readFileSync(path.join(src,'reference/editorial/v0.2.150/AVANT_APRES.json'),'utf8'));
const i18nFiles={
 fr:['javascript/00-languages/02-i18n-fr.js','javascript/40-world/02-world-copy-fr.js','javascript/81-lower-district/underworld/copy/42-underworld-career-copy-fr.js'],
 en:['javascript/00-languages/01-i18n-en.js','javascript/40-world/01-world-copy-en.js','javascript/81-lower-district/underworld/copy/42-underworld-career-copy-en.js'],
 es:['javascript/00-languages/03-i18n-es.js','javascript/40-world/03-world-copy-es.js','javascript/81-lower-district/underworld/copy/42-underworld-career-copy-es.js'],
 hu:['javascript/00-languages/04-i18n-hu.js','javascript/40-world/04-world-copy-hu.js','javascript/81-lower-district/underworld/copy/42-underworld-career-copy-hu.js'],
};
assert(versionAtLeast("0.2.150",JSON.parse(fs.readFileSync(path.join(src,'version.json'),'utf8')).gameVersion));
const keys=Object.keys(report.entries);
assert.equal(keys.length,51);
assert.equal(report.event_ids.length,6);
const variables=t=>[...new Set((t.match(/\{[a-zA-Z_][a-zA-Z_0-9]*\}/g)||[]))].sort();
const pat=/^\s*"([\w.]+)":\s*("(?:[^"\\]|\\.)*")\s*,?\s*$/gm;
for (const [lang,files] of Object.entries(i18nFiles)) {
  const found=new Map();
  for (const file of files) {
    const input=fs.readFileSync(path.join(src,file),'utf8');
    for (const m of input.matchAll(pat)) {
      if (keys.includes(m[1])) {
        assert(!found.has(m[1]),`Duplicate ${lang}:${m[1]}`);
        found.set(m[1],JSON.parse(m[2]));
      }
    }
  }
  assert.equal(found.size,keys.length,`Missing contextual keys in ${lang}`);
  for (const key of keys) {
    const pair=report.entries[key][lang];
    assert(pair && pair.before!==pair.after,`${lang}:${key} unchanged`);
    assert.equal(found.get(key),pair.after,`Unverified ${lang}:${key}`);
    assert.deepEqual(variables(pair.after),variables(pair.before),`${lang}:${key} interpolation changed`);
    assert(!pair.after.includes('<script'),`Unsafe script ${lang}:${key}`);
    assert(!pair.after.includes('[TODO]'),`Unfinished ${lang}:${key}`);
  }
}
const grouped=new Map();
for (const key of keys) {
  const m=key.match(/^(story\.[^.]+|everyday\.[^.]+)\./);
  assert(m,key);
  if (!grouped.has(m[1])) grouped.set(m[1],[]);
  grouped.get(m[1]).push(key);
}
assert.equal(grouped.size,6);
assert.equal(grouped.get('story.threeTokens').length,9);
assert.equal(grouped.get('story.clearWater').length,6);
assert.equal(grouped.get('story.ignifereForge').length,8);
assert.equal(grouped.get('story.humStops').length,7);
assert.equal(grouped.get('everyday.gambling').length,13);
assert.equal(grouped.get('everyday.contest').length,8);
for (const variant of ['arm','hold','throw','drink','slap']) {
 assert(keys.includes(`everyday.contest.lead.${variant}`));
}
for (const key of ['everyday.contest.result.win','everyday.contest.result.lose','everyday.contest.result.leave']) {
 for (const lang of Object.keys(i18nFiles)) assert(!report.entries[key][lang].after.includes('{name}'));
}
const registry=fs.readFileSync(path.join(src,'javascript/40-world/37-everyday-context-events.js'),'utf8');
for (const eventId of report.event_ids) {
  assert(registry.includes(`"${eventId}"`),`Missing live event ${eventId}`);
}
console.log(`PASS v150: ${grouped.size} contextual events, ${keys.length} reviewed narrative keys, ${keys.length*4} localized strings, branches and placeholders intact`);
