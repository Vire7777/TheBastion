#!/usr/bin/env node
/* Compile the hand-authored four-language narrative source. No AI/API call,
 * dependency or automatic translation is involved. All prose is in the .txt
 * files; this script only assigns stable keys and validates the graph. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
export function compileLivingStories({ quiet = false } = {}) {
const source = path.join(here, 'narratives');
const out = path.resolve(here, '../javascript/88-living-stories');
const languages = ['fr','en','es','hu'];
const dicts = Object.fromEntries(languages.map(l => [l, {}]));
const stories = [];
let story, stage, choice, variant;
const fail = message => { throw new Error(message); };
const copy = (key, raw, file, line) => {
  const texts = raw.split(' || ').map(t => t.trim().replace(/\\n/g, '\n'));
  if (texts.length !== 4 || texts.some(t => !t)) fail(`${file}:${line}: expected four nonempty translations for ${key}`);
  const placeholders = t => [...t.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(m => m[1]).sort().join(',');
  if (!texts.every(t => placeholders(t) === placeholders(texts[0]))) fail(`Placeholder mismatch: ${key}`);
  texts.forEach((text,i) => { if (dicts[languages[i]][key]) fail(`Duplicate key ${key}`); dicts[languages[i]][key] = text; });
  return key;
};
for (const file of fs.readdirSync(source).filter(n => n.endsWith('.txt')).sort()) {
  fs.readFileSync(path.join(source,file),'utf8').split(/\r?\n/).forEach((line,index) => {
    if (!line.trim() || line.startsWith('#')) return;
    const space = line.indexOf(' '), type = line.slice(0,space), rest = line.slice(space+1);
    if (type === 'STORY') { story = JSON.parse(rest); story.stages = {}; stories.push(story); stage = choice = variant = null; }
    else if (type === 'TITLE') story.titleKey = copy(`living.${story.id}.title`,rest,file,index+1);
    else if (type === 'SCENE') { stage = JSON.parse(rest); story.stages[stage.id] = stage; stage.choices = []; choice = variant = null; }
    else if (type === 'NAME') stage.titleKey = copy(`living.${story.id}.${stage.id}.title`,rest,file,index+1);
    else if (type === 'TEXT') {
      if (variant) { variant.textKey = copy(`living.${story.id}.${stage.id}.variant${stage.variants.length}`,rest,file,index+1); variant=null; }
      else stage.textKey = copy(`living.${story.id}.${stage.id}.text`,rest,file,index+1);
    }
    else if (type === 'VARIANT') { variant=JSON.parse(rest); (stage.variants ||= []).push(variant); }
    else if (type === 'CHOICE') { choice=JSON.parse(rest); stage.choices.push(choice); }
    else if (type === 'LABEL') choice.labelKey=copy(`living.${story.id}.${stage.id}.${choice.id}.label`,rest,file,index+1);
    else if (type === 'RESULT') choice.resultKey=copy(`living.${story.id}.${stage.id}.${choice.id}.result`,rest,file,index+1);
    else fail(`${file}:${index+1}: unknown record ${type}`);
  });
}
const ids = new Set();
const conditionKeys = new Set(['flag','notFlag','anyFlags','minDay','guardGrade','employed','skill','skillValue','weather']);
const tags = new Set(['care','exploit','truth','conceal','coerce','loyalty','defy']);
const conditions = (value, label) => {
  for (const key of Object.keys(value || {})) if (!conditionKeys.has(key)) fail(`Unknown condition ${label}: ${key}`);
};
const effects = (e = {}, story, label) => {
  const allowed = new Set(['tokens','tokenTransfers','flags','favors','pressure','days','stats','rep','witnesses','hope','supplies','tags','relations']);
  for (const key of Object.keys(e)) if (!allowed.has(key)) fail(`Unknown effect ${label}: ${key}`);
  for (const role of [...Object.keys(e.relations || {}),...Object.keys(e.favors || {}),...(e.witnesses || [])]) if (!story.cast[role]) fail(`Unknown cast role ${label}: ${role}`);
  // Every monetary result must specify its counterparty. External endpoints
  // name an intentionally abstract pool/expense rather than an invented NPC.
  const transfers = e.tokenTransfers || [];
  const endpoint = id => typeof id === 'string' && (id === 'player' || Object.hasOwn(story.cast, id) || /^external:[a-zA-Z][a-zA-Z0-9]*$/.test(id));
  if (!Array.isArray(transfers) || !Number.isSafeInteger(e.tokens || 0)) fail(`Invalid token contract ${label}`);
  let net = 0;
  for (const t of transfers) {
    if (!t || !endpoint(t.from) || !endpoint(t.to) || t.from === t.to || !Number.isSafeInteger(t.amount) || t.amount <= 0) fail(`Invalid token transfer ${label}`);
    net += (t.to === 'player' ? t.amount : 0) - (t.from === 'player' ? t.amount : 0);
  }
  if (net !== (e.tokens || 0) || Boolean(e.tokens) !== Boolean(transfers.length)) fail(`Unbalanced/missing token transfer ${label}`);
  for (const tag of e.tags || []) if (!tags.has(tag)) fail(`Unknown attitude tag ${label}: ${tag}`);
  for (const stat of Object.keys(e.stats || {})) if (!['hunger','thirst','fatigue','health','stress','intoxication'].includes(stat)) fail(`Unknown stat ${label}: ${stat}`);
  for (const sector of Object.keys(e.pressure || {})) if (!['food','water','medicine','materials','tools','drugs','social'].includes(sector)) fail(`Unknown sector ${label}: ${sector}`);
  for (const id of Object.keys(e.rep || {})) if (!(Number(id)>=1 && Number(id)<=13)) fail(`Unknown district ${label}: ${id}`);
};
for (const s of stories) {
  conditions(s.requires, s.id);
  if (ids.has(s.id)) fail(`Duplicate story ${s.id}`); ids.add(s.id);
  if (!s.titleKey || !s.stages[s.start || 'opening']) fail(`Missing opening/title ${s.id}`);
  const visited = new Set();
  function visit(id, stack=[]) {
    if (stack.includes(id)) fail(`Unbounded story cycle ${s.id}/${id}`);
    const st=s.stages[id]; if (!st) fail(`Dangling stage ${s.id}/${id}`);
    visited.add(id);
    conditions(st.requires, `${s.id}/${id}`);
    for (const v of st.variants || []) conditions(v.requires, `${s.id}/${id}/variant`);
    for (const role of st.present || ['a']) if (!s.cast[role]) fail(`Unknown scene actor ${s.id}/${id}: ${role}`);
    if (!st.textKey || !st.titleKey || st.choices.length < 2) fail(`Incomplete scene ${s.id}/${id}`);
    const choices=new Set();
    if (!st.choices.some(c => !c.requires && (!c.effects || (!c.effects.tokens && !c.effects.tokenTransfers?.length)) && !Object.values(c.effects?.supplies||{}).some(n=>n<0))) fail(`No free fallback ${s.id}/${id}`);
    for(const c of st.choices) {
      if(choices.has(c.id) || !c.labelKey || !c.resultKey) fail(`Incomplete/duplicate choice ${s.id}/${id}/${c.id}`);
      choices.add(c.id);
      conditions(c.requires, `${s.id}/${id}/${c.id}`);
      effects(c.effects, s, `${s.id}/${id}/${c.id}`);
      if ((c.minutes || 0) < 0 || (c.minutes || 0) % 15 !== 0) fail(`Off-grid duration ${s.id}/${id}/${c.id}`);
      if(c.next) visit(c.next,stack.concat(id));
    }
  }
  visit(s.start || 'opening');
  if(visited.size !== Object.keys(s.stages).length) fail(`Unreachable scenes ${s.id}: ${Object.keys(s.stages).filter(id=>!visited.has(id))}`);
}
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'10-living-stories-data.js'),'"use strict";\n\n'+JSON.stringify(stories,null,2)+'.forEach(setup.LivingStories.register);\n');
for(const lang of languages) fs.writeFileSync(path.join(out,`20-living-stories-${lang}.js`),'"use strict";\n\nObject.assign(setup.translations.'+lang+', '+JSON.stringify(dicts[lang],null,2)+');\n');
const summary={stories:stories.length,scenes:stories.reduce((n,s)=>n+Object.keys(s.stages).length,0),choices:stories.reduce((n,s)=>n+Object.values(s.stages).reduce((m,st)=>m+st.choices.length,0),0),keysPerLanguage:Object.keys(dicts.fr).length,families:Object.fromEntries(['relations','power','community'].map(f=>[f,stories.filter(s=>s.family===f).length]))};
if (!quiet) console.log(JSON.stringify(summary,null,2));
fs.writeFileSync(path.join(source,'catalogue.json'),JSON.stringify({summary,stories:stories.map(s=>({id:s.id,family:s.family,title:dicts.fr[s.titleKey],scenes:Object.keys(s.stages),requires:s.requires||{}}))},null,2)+'\n');
return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) compileLivingStories();
