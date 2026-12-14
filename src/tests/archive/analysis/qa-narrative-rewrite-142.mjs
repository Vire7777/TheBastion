#!/usr/bin/env node
/* v0.2.142 editorial smoke: run from any cwd. Not a substitute for human literary QA. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const SRC=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const langs=['fr','en','es','hu'];
const version=JSON.parse(fs.readFileSync(path.join(SRC,'version.json'),'utf8'));
assert(['0.2.142','0.2.143','0.2.144','0.2.145','0.2.146','0.2.147','0.2.148','0.2.149','0.2.150','0.2.151','0.2.152','0.2.153','0.2.154','0.2.155','0.2.156'].includes(version.gameVersion));
const placeholders=s=>[...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(x=>x[1]).sort().join(',');
let records=0,stories=0,scenes=0;
for(const name of fs.readdirSync(path.join(SRC,'build','narratives')).filter(x=>x.endsWith('.txt'))){
  const lines=fs.readFileSync(path.join(SRC,'build','narratives',name),'utf8').split(/\r?\n/);
  for(const [i,line] of lines.entries()){
    if(line.startsWith('STORY '))stories++;
    if(line.startsWith('SCENE '))scenes++;
    if(!/^(TITLE|NAME|TEXT|LABEL|RESULT) /.test(line))continue;
    const parts=line.slice(line.indexOf(' ')+1).split(' || ');
    assert.equal(parts.length,4,`${name}:${i+1}`);
    assert(parts.every(x=>x.trim().length>0),`${name}:${i+1}: empty localization`);
    assert(parts.every(x=>placeholders(x)===placeholders(parts[0])),`${name}:${i+1}: placeholder mismatch`);
    records++;
  }
}
assert.equal(stories,50);assert.equal(scenes,119);
const copy={};
for(const name of [
  'javascript/45-central-square/74-art-studio-incidents-copy.js',
  'javascript/40-world/01-world-copy-en.js','javascript/40-world/02-world-copy-fr.js',
  'javascript/40-world/03-world-copy-es.js','javascript/40-world/04-world-copy-hu.js',
  'javascript/40-world/42-upper-district-story-texts-en.js',
  'javascript/40-world/43-upper-district-story-texts-fr.js',
  'javascript/40-world/44-upper-district-story-texts-es.js',
  'javascript/40-world/45-upper-district-story-texts-hu.js'
]){
  const setup={translations:Object.fromEntries(langs.map(lang=>[lang,{}]))};
  vm.runInNewContext(fs.readFileSync(path.join(SRC,name),'utf8'),{setup}, {filename:name});
  for(const lang of langs)Object.assign(copy[lang]??={},setup.translations[lang]);
}
for(const lang of langs){
  for(const key of ['reserve.opening','artworks.opening','artworks.recover.force','artworks.recover.forceResult']){
    assert(copy[lang][`art141.${key}`],`${lang} missing art141.${key}`);
  }
  assert(copy[lang]['art141.artworks.recover.force'].length<120,`${lang}: force button text invalid`);
  assert(copy[lang]['art141.artworks.recover.forceResult'].length>120,`${lang}: force result lost`);
  assert(copy[lang]['upper.story.wall.lead'].includes('{owner}'));
  assert(copy[lang]['everyday.debt.lead'].includes('{a}') && copy[lang]['everyday.debt.lead'].includes('{b}'));
}
for(const key of ['reserve.opening','artworks.opening','artworks.recover.forceResult']){
  const pp=langs.map(lang=>placeholders(copy[lang][`art141.${key}`]));
  assert(pp.every(x=>x===pp[0]),`art141.${key} placeholders differ: ${pp.join('/')}`);
}
console.log(JSON.stringify({status:'passed',version:version.gameVersion,stories,scenes,localizedRecords:records,locales:langs,studioForceKeyCollision:'fixed'},null,2));
