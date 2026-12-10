#!/usr/bin/env node
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const src=path.resolve(here,'../..');
const read=relative=>fs.readFileSync(path.join(src,relative),'utf8');
const setup={ translations:{en:{},fr:{},es:{},hu:{}}, Items:{definitions:{},registerDefinitions(d){Object.assign(this.definitions,d)}} };
const ctx=vm.createContext({setup,console});
let checks=0;
const ok=(condition,description)=>{ checks++; if(!condition) throw Error(description) };
for(const [lang,copy] of [['en','01-character-copy-en.js'],['fr','02-character-copy-fr.js'],['es','03-character-copy-es.js'],['hu','04-character-copy-hu.js']]) {
 vm.runInContext(read('javascript/20-character/'+copy),ctx);
 vm.runInContext(read('javascript/40-world/04-item-hints-'+lang+'.js'),ctx);
 ok(Boolean(setup.translations[lang]['dossier.employment.underworld']),`Missing underworld occupation in ${lang}`);
 ok(!String(setup.translations[lang]['dossier.employment.underworld']).includes('dossier.'),`Raw occupation token in ${lang}`);
}
setup.t=(key,values,fallback)=>setup.translations[setup.locale||'en'][key]??fallback??'['+key+']';
for(const f of ['05-items-registry.js','06-items-equipment.js','07-items-medical.js','08-items-material.js','09-items-relic.js','10-items-object.js','11-items-tool.js','12-items-resource.js'])vm.runInContext(read('javascript/40-world/'+f),ctx);
const ids=Object.keys(setup.Items.definitions);
ok(ids.length===83,`Expected 83 active items, found ${ids.length}`);
for(const lang of ['en','fr','es','hu']) {
 setup.locale=lang;
 for(const id of ids) {
  const key='item.hint.'+id; const hint=setup.translations[lang][key];
  ok(typeof hint==='string'&&hint.length>=30&&hint.length<230,`${lang} missing/too long: ${key}`);
  ok(!/[0-9]/.test(hint),`${lang} numerical promise: ${key}`);
  ok(setup.Items.description(id)===hint,`${lang} registry did not resolve ${key}`);
 }
 for(const key of ['item.hint.artwork','item.hint.storyPlush','item.hint.storyNotebook'])ok(Boolean(setup.translations[lang][key]),`${lang} dynamic hint missing: ${key}`);
}
ok(setup.Items.description('madeUpItem')==='', 'Unknown item should have no invented hint');
const en=setup.translations.en;
for(const id of ['protectiveGloves','workGloves'])ok(!/combat bonus|improves combat|\+1/i.test(en['item.hint.'+id]),`Unsupported fight bonus: ${id}`);
for(const file of ['javascript/40-world/30-inventory-system.js','styles/40-world/30-inventory.css'])ok(read(file).includes('inventory-item-hint-detail'),`Visible disclosure missing in ${file}`);
console.log(`PASS v0.3.28 item hints & underworld record: ${ids.length} catalog items x 4 languages, ${checks} assertions`);
