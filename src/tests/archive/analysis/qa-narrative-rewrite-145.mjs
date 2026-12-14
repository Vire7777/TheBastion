#!/usr/bin/env node
/* v0.2.145: verifies editorial delivery, complete story coverage and unchanged graph.
   Structural tests do not certify native-speaker literary quality. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const src=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const locales=['fr','en','es','hu'];
const version=JSON.parse(fs.readFileSync(path.join(src,'version.json'),'utf8')).gameVersion;
assert(['0.2.145','0.2.146','0.2.147','0.2.148','0.2.149','0.2.150','0.2.151','0.2.152','0.2.153','0.2.154','0.2.155','0.2.156'].includes(version));
const proof=JSON.parse(fs.readFileSync(path.join(src,'reference/editorial/v0.2.145/AVANT_APRES.json'),'utf8'));
assert.equal(proof.base,'0.2.144');
assert.equal(proof.edition,'0.2.145');
assert.equal(proof.changed_entries,46);
assert.equal(proof.stories.length,5);
const overlays148 = new Map(JSON.parse(fs.readFileSync(path.join(src,'reference/editorial/v0.2.148/AVANT_APRES.json'),'utf8')).changes.map(r=>[path.basename(r.file)+':'+r.line,r.after]));
const tags=s=>[...s.matchAll(/\{([\w]+)\}/g)].map(x=>x[1]).sort().join(',');
const graph=fs.readFileSync(path.join(src,'javascript/88-living-stories/10-living-stories-data.js'));
assert.equal(crypto.createHash('sha256').update(graph).digest('hex'),'5c6bb137af9ba3cfc6c8fa97dce2f85ba7d46ee37e056c8a1781d611f86f1fbc','story graph differs from v0.2.144');
const all=new Map(); const counts=new Map();let currentStory=null,currentScene=null,currentChoice=null, stories=0,scenes=0,choices=0,allFields=0;
const folder=path.join(src,'build/narratives');
for(const file of fs.readdirSync(folder).filter(x=>x.endsWith('.txt')).sort()){
  for(const [i,line] of fs.readFileSync(path.join(folder,file),'utf8').split(/\r?\n/).entries()){
    if(line.startsWith('STORY ')){currentStory=JSON.parse(line.slice(6)).id;currentScene=currentChoice=null;stories++;}
    else if(line.startsWith('SCENE ')){currentScene=JSON.parse(line.slice(6)).id;currentChoice=null;scenes++;}
    else if(line.startsWith('CHOICE ')){currentChoice=JSON.parse(line.slice(7)).id;choices++;}
    else if(/^(TEXT|RESULT|TITLE|NAME|LABEL) /.test(line)){
      const field=line.slice(0,line.indexOf(' '));
      const content=line.slice(line.indexOf(' ')+1).split(' || ');
      assert.equal(content.length,4,`${file}:${i+1}: four locales`);
      assert(content.every(x=>x.trim().length),`${file}:${i+1}: missing locale`);
      assert(content.every(x=>tags(x)===tags(content[0])),`${file}:${i+1}: cast placeholder mismatch`);
      const key=[currentStory,currentScene,field==='RESULT'||field==='LABEL'?currentChoice:'',field].join('|');
      const n=counts.get(key)||0; counts.set(key,n+1);
      all.set(`${key}|${n}`,{line:i+1,file,content});
      allFields++;
    }
  }
}
assert.deepEqual({stories,scenes,choices},{stories:50,scenes:119,choices:305});
assert.equal(allFields,906);
const verified=new Set();
for(const item of proof.changes){
 const key=[item.story,item.scene,item.field==='RESULT'?item.choice:'',item.field,0].join('|');
 assert(!verified.has(key),`duplicate proof record ${key}`);verified.add(key);
 const actual=all.get(key);assert(actual,`missing source record ${key}`);
 assert.equal(actual.line,item.line,`${key} line shifted`);
 assert.equal(path.basename(item.source),actual.file,`${key} file shifted`);
 for(const [index,lang] of locales.entries()){
   assert.equal(actual.content[index],(overlays148.get(actual.file+':'+actual.line)?.[lang] ?? item.after[lang]).replace(/\n/g,'\\n'),`${key} ${lang} text mismatch`);
   const before=new Set(tags(item.before[lang]).split(',').filter(Boolean));
   const after=new Set(tags(item.after[lang]).split(',').filter(Boolean));
   for(const tag of before)assert(after.has(tag),`lost ${tag} in ${key}:${lang}`);
   assert.notEqual(item.before[lang],item.after[lang],`${key}:${lang} unchanged`);
 }
}
const targeted=new Set(proof.stories);
for(const key of all.keys()){
 const [story,, ,field]=key.split('|');
 if(targeted.has(story) && ['TEXT','RESULT'].includes(field))assert(verified.has(key),`incomplete story ${key}`);
}
assert.equal(verified.size,46);
console.log(JSON.stringify({result:'passed',version,stories,scenes,choices,translations:allFields*4,fullyRewrittenStories:[...targeted],rewrittenEntries:verified.size,rewrittenLocaleSegments:verified.size*4,graph:'byte-identical to v0.2.144'},null,2));
