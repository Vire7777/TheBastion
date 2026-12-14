#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const src=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const report=JSON.parse(fs.readFileSync(path.join(src,'reference/editorial/v0.2.149/AVANT_APRES.json'),'utf8'));
const files={fr:'02-i18n-fr.js',en:'01-i18n-en.js',es:'03-i18n-es.js',hu:'04-i18n-hu.js'};
const pattern=/^\s*"([\w.]+)":\s*("(?:[^"\\]|\\.)*")\s*,?\s*$/gm;
const keys=Object.keys(report.entries);
assert.equal(keys.length,43);
const prefix=new Set(keys.map(k=>k.split('.').slice(0,2).join('.')));
assert.equal(prefix.size,6);
for(const [lang,file] of Object.entries(files)){
 const text=fs.readFileSync(path.join(src,'javascript/00-languages',file),'utf8');
 const translations=new Map();
 for(const match of text.matchAll(pattern)){
  assert(!translations.has(match[1]),`Duplicate ${lang}:${match[1]}`);
  translations.set(match[1],JSON.parse(match[2]));
 }
 for(const key of keys){
  const entry=report.entries[key]?.[lang];
  assert(entry,`Missing audit entry for ${lang}:${key}`);
  assert.equal(translations.get(key),entry.after,`${lang}:${key} is not the reviewed text`);
  assert.notEqual(entry.before,entry.after,`${lang}:${key} is unchanged`);
  const variables=s=>new Set([...s.matchAll(/\{[a-zA-Z_][a-zA-Z_0-9]*\}/g)].map(m=>m[0]));
  assert.deepEqual([...variables(entry.before)].sort(),[...variables(entry.after)].sort(),`Placeholders changed at ${lang}:${key}`);
  assert(!entry.after.includes('<script'),`Unsafe markup in ${lang}:${key}`);
 }
}
const engine=fs.readFileSync(path.join(src,'javascript/40-world/37-everyday-context-events.js'),'utf8');
for(const [eventId,openName] of Object.entries({
 story_soup_floor:'SE.openSoupFloor',story_bag_emptied:'SE.openBagEmptied',story_foreman_favor:'SE.openForemanFavor',
 story_not_even_there:'SE.openNotEvenThere',story_next_newcomer:'SE.openNextNewcomer',story_verrier_object:'SE.openVerrierObject'
})){
 assert(engine.includes(`id: "${eventId}"`),`Event missing ${eventId}`);
 assert(engine.includes(openName),`Missing event presenter ${openName}`);
}
for(const lang of Object.keys(files)){
 const lead=report.entries['story.notEvenThere.lead'][lang].after;
 assert(!/At the workshop|À l'atelier|En el taller|A műhelyben/.test(lead),'Workplace-neutral scene violated');
}
console.log(`PASS contextual v149: ${prefix.size} events, ${keys.length} narrative keys, ${keys.length*4} localizations, interpolations and branches intact`);
