#!/usr/bin/env node
/* Narrative completion QA for v0.2.148; does not certify literary quality. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const root = path.dirname(src);
const version = JSON.parse(fs.readFileSync(path.join(src,'version.json'),'utf8')).gameVersion;
assert(['0.2.148','0.2.149','0.2.150','0.2.151','0.2.152','0.2.153','0.2.154','0.2.155','0.2.156'].includes(version));
const proof = JSON.parse(fs.readFileSync(path.join(src,'reference/editorial/v0.2.148/AVANT_APRES.json'),'utf8'));
const coverage = JSON.parse(fs.readFileSync(path.join(src,'reference/editorial/v0.2.147/COUVERTURE_LITTERAIRE-v147.json'),'utf8'));
assert.equal(proof.records,106);
assert.equal(proof.changes.length,106);
assert.equal(proof.stories.length,15);
assert.equal(proof.base_version,'0.2.147');
assert.equal(proof.edition_version,'0.2.148');
const graph = fs.readFileSync(path.join(src,'javascript/88-living-stories/10-living-stories-data.js'));
const graphSha = crypto.createHash('sha256').update(graph).digest('hex');
assert.equal(graphSha,'5c6bb137af9ba3cfc6c8fa97dce2f85ba7d46ee37e056c8a1781d611f86f1fbc', 'Narrative story graph must stay byte-identical');
const locales = ['fr','en','es','hu'];
const tags = s => [...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(x=>x[1]).sort();
let story=null, scene=null, choice=null, variant=0;
let stories=0, scenes=0, choices=0, localized=0;
const entries=new Map();
for(const file of fs.readdirSync(path.join(src,'build/narratives')).filter(x=>x.endsWith('.txt')).sort()){
 const lines=fs.readFileSync(path.join(src,'build/narratives',file),'utf8').split(/\r?\n/);
 for(const [index,line] of lines.entries()){
  if(line.startsWith('STORY ')){story=JSON.parse(line.slice(6)).id;scene=choice=null;stories++;}
  else if(line.startsWith('SCENE ')){scene=JSON.parse(line.slice(6)).id;choice=null;variant=0;scenes++;}
  else if(line.startsWith('CHOICE ')){choice=JSON.parse(line.slice(7)).id;choices++;}
  else if(/^(TITLE|NAME|TEXT|RESULT|LABEL) /.test(line)){
    const field=line.slice(0,line.indexOf(' '));
    const values=line.slice(line.indexOf(' ')+1).split(' || ');
    assert.equal(values.length,4,`${file}:${index+1}: expected exactly four locales`);
    assert(values.every(v=>v.trim()),`${file}:${index+1}: empty translation`);
    for(const value of values) assert.deepEqual(tags(value),tags(values[0]),`${file}:${index+1}: placeholder mismatch`);
    const sub=field==='TEXT' ? (variant?`@variant${variant}`:'') : ((field==='RESULT'||field==='LABEL')?choice:'');
    if(field==='TEXT')variant++;
    const key=[story,scene,sub||'',field].join('|');
    assert(!entries.has(key), `Duplicate key ${key}`);
    entries.set(key,{file,line:index+1,values});
    localized++;
  }
 }
}
assert.deepEqual({stories,scenes,choices},{stories:50,scenes:119,choices:305});
assert.equal(localized,906);
const coverageSet = new Set(Object.values(coverage.incomplete_stories).flatMap(x=>x.remaining_keys.map(k=>k.join('|'))));
const proofSet = new Set();
for(const row of proof.changes){
 const key=row.key.join('|');
 assert(!proofSet.has(key),`Repeated edited key ${key}`);proofSet.add(key);
 const entry=entries.get(key);assert(entry,`Missing story entry ${key}`);
 assert.equal(entry.file,path.basename(row.file),`${key}: wrong source file`);
 assert.equal(entry.line,row.line,`${key}: wrong line number`);
 for(const [i,lang] of locales.entries()){
  const before=row.before[lang], after=row.after[lang];
  assert.equal(entry.values[i],after.replace(/\n/g,'\\n'),`${key}: ${lang}: current text differs from proof`);
  assert.notEqual(before,after,`${key}: ${lang}: text was not revised`);
  const oldTags=new Set(tags(before)), newTags=new Set(tags(after));
  for(const token of oldTags) assert(newTags.has(token), `${key}: ${lang}: deleted cast variable {${token}}`);
 }
}
assert.deepEqual([...proofSet].sort(),[...coverageSet].sort(),'All 106 prior unreviewed story segments must be completed with no additions');
for(const [storyName,rec] of Object.entries(coverage.incomplete_stories)){
  assert(rec.remaining_keys.every(k=>proofSet.has(k.join('|'))),`Unreviewed segment for ${storyName}`);
}
assert.equal(coverage.stories_all_text_and_results_reviewed+Object.keys(coverage.incomplete_stories).length,50);
console.log(JSON.stringify({status:'passed',version,previouslyComplete:coverage.stories_all_text_and_results_reviewed,nowCompleted:proof.stories.length,allPersistentStoriesComplete:50,storyNodes:stories,scenes,choices,localizedEntries:localized,newlyRewrittenEntries:proofSet.size,newlyRewrittenTranslations:proofSet.size*4,originalStoryGraphSha256:graphSha},null,2));
