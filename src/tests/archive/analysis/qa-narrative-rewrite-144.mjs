#!/usr/bin/env node
/* v0.2.144 editorial QA. Does not certify human prose quality in four languages. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const SRC=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const lang=['fr','en','es','hu'];
const ver=JSON.parse(fs.readFileSync(path.join(SRC,'version.json'),'utf8'));
assert(['0.2.144','0.2.145','0.2.146','0.2.147','0.2.148','0.2.149','0.2.150','0.2.151','0.2.152','0.2.153','0.2.154','0.2.155','0.2.156'].includes(ver.gameVersion));
const folder=path.join(SRC,'build','narratives');
const report=JSON.parse(fs.readFileSync(path.join(SRC,'reference','editorial','v0.2.144','AVANT_APRES.json'),'utf8'));
assert.equal(report.base,'0.2.143');assert.equal(report.edition,'0.2.144');
assert.equal(report.changed_entries,66);assert.equal(report.stories.length,7);
const asWritten=s=>s.replace(/\n/g,'\\n');
const overlays148 = new Map(JSON.parse(fs.readFileSync(path.join(SRC,'reference/editorial/v0.2.148/AVANT_APRES.json'),'utf8')).changes.map(r=>[path.basename(r.file)+':'+r.line,r.after]));
const tags=s=>[...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(x=>x[1]).sort().join(',');
let stories=0,scenes=0,choices=0,localized=0;
const keys=new Map();let story=null,scene=null,choice=null;const counts=new Map();
for(const filename of fs.readdirSync(folder).filter(x=>x.endsWith('.txt')).sort()){
 for(const [i,line] of fs.readFileSync(path.join(folder,filename),'utf8').split(/\r?\n/).entries()){
  if(line.startsWith('STORY ')){story=JSON.parse(line.slice(6)).id;scene=choice=null;stories++;counts.clear();}
  else if(line.startsWith('SCENE ')){scene=JSON.parse(line.slice(6)).id;choice=null;scenes++;counts.clear();}
  else if(line.startsWith('CHOICE ')){choice=JSON.parse(line.slice(7)).id;choices++;}
  else if(/^(TEXT|RESULT|TITLE|NAME|LABEL) /.test(line)){
   const typ=line.split(' ',1)[0];const parts=line.slice(typ.length+1).split(' || ');
   assert.equal(parts.length,4,`${filename}:${i+1} languages`);
   assert(parts.every(x=>x.trim()),`${filename}:${i+1} empty locale`);
   assert(parts.every(x=>tags(x)===tags(parts[0])),`${filename}:${i+1} placeholder mismatch`);
   const raw=[story,scene,typ==='RESULT'||typ==='LABEL'?choice:null,typ].join('|');
   const idx=counts.get(raw)||0;counts.set(raw,idx+1);
   keys.set(`${raw}|${idx}`,{filename,line,i,parts});
   localized++;
  }
 }
}
assert.deepEqual({stories,scenes,choices},{stories:50,scenes:119,choices:305});
const tracked=new Set();
for(const item of report.changes){
 const raw=[item.story,item.scene,item.field==='RESULT'||item.field==='LABEL'?item.choice:null,item.field].join('|');
 const key=`${raw}|${item.index||0}`;
 assert(!tracked.has(key),`duplicate ${key}`);tracked.add(key);
 const found=keys.get(key);
 assert(found,`missing ${key}`);
 assert(found.filename===path.basename(item.source),`source mismatch ${key}`);
 for(const [i,lng] of lang.entries()){
  const want=(overlays148.get(found.filename+':'+(found.i+1))?.[lng] ?? item.after[lng]).replace(/\n/g,'\\n');
  assert.equal(found.parts[i],want,`${key}:${lng} failed to match approved record`);
  const oldTags=new Set(tags(item.before[lng]).split(',').filter(Boolean));
  const newTags=new Set(tags(item.after[lng]).split(',').filter(Boolean));
  for(const tok of oldTags)assert(newTags.has(tok),`${key}:${lng} lost ${tok}`);
 }
}
for(const [key,record] of keys){
 const story=key.split('|')[0],field=key.split('|')[3];
 if(report.stories.includes(story)&&['TEXT','RESULT'].includes(field))assert(tracked.has(key),`${story}: missing edit ${key}`);
}
console.log(JSON.stringify({status:'passed',version:ver.gameVersion,stories,scenes,choices,localizedRecords:localized,changedRecords:tracked.size,locales:lang,fullRewriteStories:report.stories},null,2));
