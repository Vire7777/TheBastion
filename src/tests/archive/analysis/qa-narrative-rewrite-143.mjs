#!/usr/bin/env node
/* v0.2.143 editorial content and graph-contract guard. Does not replace human literary review. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const SRC=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const langs=['fr','en','es','hu'];
const ver=JSON.parse(fs.readFileSync(path.join(SRC,'version.json'),'utf8'));
assert(['0.2.143','0.2.144','0.2.145','0.2.146','0.2.147','0.2.148','0.2.149','0.2.150','0.2.151','0.2.152','0.2.153','0.2.154','0.2.155','0.2.156'].includes(ver.gameVersion));
const folder=path.join(SRC,'build','narratives');
const records=new Map();let story=null,scene=null,choice=null,stories=0,scenes=0,choices=0,localizedRecords=0;
const overlays148 = new Map(JSON.parse(fs.readFileSync(path.join(SRC,'reference/editorial/v0.2.148/AVANT_APRES.json'),'utf8')).changes.map(r=>[path.basename(r.file)+':'+r.line,r.after]));
const tags=s=>[...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(x=>x[1]).sort().join(',');
for(const filename of fs.readdirSync(folder).filter(s=>s.endsWith('.txt')).sort()){
 const lines=fs.readFileSync(path.join(folder,filename),'utf8').split(/\r?\n/);
 for(const [i,line] of lines.entries()){
  if(line.startsWith('STORY ')){story=JSON.parse(line.slice(6)).id;scene=choice=null;stories++;}
  else if(line.startsWith('SCENE ')){scene=JSON.parse(line.slice(6)).id;choice=null;scenes++;}
  else if(line.startsWith('CHOICE ')){choice=JSON.parse(line.slice(7)).id;choices++;}
  else if(/^(TEXT|RESULT|LABEL|NAME|TITLE) /.test(line)){
   const v=line.slice(line.indexOf(' ')+1).split(' || ');
   assert.equal(v.length,4,`${filename}:${i+1} language field count`);
   assert(v.every(x=>x.trim().length>0),`${filename}:${i+1} empty localization`);
   assert(v.every(x=>tags(x)===tags(v[0])),`${filename}:${i+1} placeholder parity`);
   records.set(`${filename}:${i+1}`,{story,scene,choice,text:line});
   localizedRecords++;
  }
 }
}
assert.equal(stories,50);assert.equal(scenes,119);assert.equal(choices,305);
const proof=JSON.parse(fs.readFileSync(path.join(SRC,'reference','editorial','v0.2.143','AVANT_APRES.json'),'utf8'));
assert.equal(proof.from,'0.2.142');assert.equal(proof.to,'0.2.143');
assert.equal(proof.changed_entries,76);
assert.equal(proof.stories_touched.length,12);
const used=new Set();
for(const record of proof.changes){
 const rel=record.source.replace(/^src\/build\/narratives\//,'');
 const key=`${rel}:${record.line}`;
 assert(!used.has(key),`duplicate proof ${key}`);used.add(key);
 const entry=records.get(key);
 assert(entry,`no source for ${key}`);
 assert.equal(entry.story,record.story);assert.equal(entry.scene,record.scene);
 const raw=entry.text.slice(entry.text.indexOf(' ')+1).split(' || ');
 for(const [i,lang] of langs.entries()){
  assert.equal(raw[i],overlays148.get(key)?.[lang]?.replace(/\n/g,'\\n') ?? record.after[lang],`${key} ${lang} proof differs from approved versions`);
  const oldTags=tags(record.before[lang]); const newTags=tags(record.after[lang]);
  for(const t of oldTags.split(',').filter(Boolean))assert(newTags.includes(t),`${key} ${lang} lost ${t}`);
 }
}
const groupNames=new Set(proof.stories_touched);
for(const filename of fs.readdirSync(folder).filter(s=>s.endsWith('.txt'))){
 let activeStory=null;const lines=fs.readFileSync(path.join(folder,filename),'utf8').split(/\r?\n/);
 for(const [i,line] of lines.entries()){
  if(line.startsWith('STORY '))activeStory=JSON.parse(line.slice(6)).id;
  if(groupNames.has(activeStory) && /^(TEXT|RESULT) /.test(line)){
   assert(used.has(`${filename}:${i+1}`),`${activeStory} incomplete rewrite at ${filename}:${i+1}`);
  }
 }
}
console.log(JSON.stringify({status:'passed',version:ver.gameVersion,stories,scenes,choices,localizedRecords,editedEntries:used.size,completelyRewrittenStories:groupNames.size,locales:langs},null,2));
