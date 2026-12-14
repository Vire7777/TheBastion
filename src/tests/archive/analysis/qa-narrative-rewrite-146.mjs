#!/usr/bin/env node
/* v0.2.146 editorial integration test; compares published content, graph and cast.
 * It does not certify literary quality or native-speaker translation fluency. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const version=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8')).gameVersion;
assert(['0.2.146','0.2.147','0.2.148','0.2.149','0.2.150','0.2.151','0.2.152','0.2.153','0.2.154','0.2.155','0.2.156'].includes(version));
const proof=JSON.parse(fs.readFileSync(path.join(root,'reference/editorial/v0.2.146/AVANT_APRES.json'),'utf8'));
const locales=['fr','en','es','hu'];
assert.deepEqual({base:proof.base,edition:proof.edition},{base:'0.2.145',edition:'0.2.146'});
assert.equal(proof.changed_entries,63);
assert.equal(proof.changes.length,63);
assert.equal(proof.stories.length,6);
const graph=fs.readFileSync(path.join(root,'javascript/88-living-stories/10-living-stories-data.js'));
assert.equal(crypto.createHash('sha256').update(graph).digest('hex'),'5c6bb137af9ba3cfc6c8fa97dce2f85ba7d46ee37e056c8a1781d611f86f1fbc');
const overlays148 = new Map(JSON.parse(fs.readFileSync(path.join(root,'reference/editorial/v0.2.148/AVANT_APRES.json'),'utf8')).changes.map(r=>[path.basename(r.file)+':'+r.line,r.after]));
const tags=text=>[...text.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(x=>x[1]).sort();
const folder=path.join(root,'build/narratives');
const entries=new Map();
let story=null,scene=null,choice=null,textIndex=0;
let stories=0,scenes=0,choices=0,localized=0;
for(const file of fs.readdirSync(folder).filter(f=>f.endsWith('.txt')).sort()) {
 const lines=fs.readFileSync(path.join(folder,file),'utf8').split(/\r?\n/);
 for(const [i,line] of lines.entries()) {
  if(line.startsWith('STORY ')){story=JSON.parse(line.slice(6)).id;scene=null;choice=null;stories++;}
  else if(line.startsWith('SCENE ')){scene=JSON.parse(line.slice(6)).id;choice=null;textIndex=0;scenes++;}
  else if(line.startsWith('CHOICE ')){choice=JSON.parse(line.slice(7)).id;choices++;}
  else if(/^(TITLE|NAME|TEXT|RESULT|LABEL) /.test(line)){
   const field=line.slice(0,line.indexOf(' '));
   const values=line.slice(line.indexOf(' ')+1).split(' || ');
   assert.equal(values.length,4,`${file}:${i+1}`);
   assert(values.every(x=>x.trim()),`${file}:${i+1} empty`);
   for(const value of values) assert.deepEqual(tags(value),tags(values[0]),`${file}:${i+1} placeholder drift`);
   const variant=field==='TEXT'&&textIndex>0?`@variant${textIndex}`:'';
   const sub=field==='RESULT'||field==='LABEL'?choice:variant;
   if(field==='TEXT')textIndex++;
   const key=[story,scene,sub||'',field].join('|');
   entries.set(key,{file,line:i+1,values});localized++;
  }
 }
}
assert.deepEqual({stories,scenes,choices},{stories:50,scenes:119,choices:305});
assert.equal(localized,906);
const seen=new Set();
for(const row of proof.changes){
 const key=[row.story,row.scene,row.choice||row.variant||'',row.field].join('|');
 assert(!seen.has(key),`duplicate proof key ${key}`);seen.add(key);
 const record=entries.get(key);assert(record,`missing ${key}`);
 assert.equal(record.file,path.basename(row.source),`source mismatch ${key}`);
 assert.equal(record.line,row.line,`line mismatch ${key}`);
 for(const [i,locale] of locales.entries()){
  assert.equal(record.values[i],(overlays148.get(record.file+':'+record.line)?.[locale] ?? row.after[locale]).replace(/\n/g,'\\n'),`${key}:${locale}`);
  assert.notEqual(row.before[locale],row.after[locale],`unchanged ${key}:${locale}`);
  const beforeTags=new Set(tags(row.before[locale]));
  const afterTags=new Set(tags(row.after[locale]));
  for(const token of beforeTags)assert(afterTags.has(token),`missing original cast ${key}:${locale}:${token}`);
 }
}
for(const key of entries.keys()) {
 const [id,,,field]=key.split('|');
 if(proof.stories.includes(id)&&(field==='TEXT'||field==='RESULT'))assert(seen.has(key),`unreviewed ${key}`);
}
assert.equal(seen.size,63);
console.log(JSON.stringify({status:'passed',version,stories,scenes,choices,localizedRecords:localized,localizedSegments:localized*4,fullyRewrittenStories:proof.stories,rewrittenEntries:seen.size,rewrittenLocaleSegments:seen.size*4,storyGraph:'byte-identical to v0.2.145'},null,2));
