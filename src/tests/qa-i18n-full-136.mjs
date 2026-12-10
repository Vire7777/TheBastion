#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
import {validateDynamicTranslationFamilies} from '../build/i18n-tools.mjs';
const validation=loadAndValidateManifest();
const {context,setup,State}=createRuntime(createBundle(validation));
State.variables=baseVariables(setup);
const languages=['en','fr','es','hu'];
const dictionaries=setup.translations;
const enKeys=Object.keys(dictionaries.en).sort();
let entries=0,checks=0;
const issues=[];
const placeholders=s=>[...new Set(Array.from(String(s).matchAll(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g),x=>x[1]))].sort().join(',');
for(const lang of languages){
 const keys=Object.keys(dictionaries[lang]).sort();
 assert.deepEqual(keys,enKeys,`Key parity: ${lang}`);
 for(const key of keys){
  entries++;
  const text=dictionaries[lang][key];
  if(typeof text!=='string'||!text.trim())issues.push({kind:'empty',lang,key});
  if(/[\uFFFD\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text))issues.push({kind:'control_char',lang,key});
  const expected=placeholders(dictionaries.en[key]),actual=placeholders(text);
  if(actual!==expected && !(lang==='fr'&&key==='npc.description.unknown'&&actual==='article,'+expected))
   issues.push({kind:'placeholder',lang,key,expected,actual});
  checks++;
 }
}
const native=setup.nativeUiTranslations||{};
const nativeKeys=Object.keys(native.en||{}).sort();
for(const lang of languages){
 assert.deepEqual(Object.keys(native[lang]||{}).sort(),nativeKeys,`Native UI key parity: ${lang}`);
 for(const key of nativeKeys){
  assert.equal(typeof native[lang][key],'string',`Native UI value ${lang}:${key}`);
  assert(native[lang][key].trim(),`Blank native UI value ${lang}:${key}`);
 }
}
const esLiteralTokens=enKeys.filter(k=>/(?<!\{)\btokens?\b(?!\})/i.test(dictionaries.es[k]));
const esTuPersona=enKeys.filter(k=>/\btu persona\b/i.test(dictionaries.es[k]));
assert.equal(esLiteralTokens.length,0,'Spanish currency terminology');
assert.equal(esTuPersona.length,0,'Spanish political idioms');
const dialogueKeys=enKeys.filter(k=>/^(?:npc\.continuity\.account\.|npc\.lived\.|npc\.opportunity\.memory\.|npc\.grievance\.)/.test(k));
const counterMarkers={en:/(?:\b(?:on|since|from|after) day \{day\}|\bday \{day\})/i,fr:/(?:\b(?:au|le|du|depuis le|apres le) jour \{day\})/i,es:/(?:\b(?:el|del|desde el) d[i\u00ed]a \{day\})/i,hu:/(?:\b\{day\}\. nap(?:on|on|\b))/i};
for(const lang of languages){
 for(const key of dialogueKeys){
  const s=dictionaries[lang][key];
  if(counterMarkers[lang].test(s))issues.push({kind:'spoken_counter',lang,key,s});
 }
}
let dyn={familyCount:0,errors:[]};
try{dyn=validateDynamicTranslationFamilies(validation.moduleSources,dictionaries)||dyn;
 for(const error of dyn.errors||[])issues.push({kind:'dynamic_family',message:error});
}
catch(e){issues.push({kind:'dynamic_validation_exception',message:e.message});}
// Sample live rendering: counts, names and gender markup must survive translation.
const rendered={};
for(const [lang,label] of Object.entries({en:'English',fr:'Fran\u00e7ais',es:'Espa\u00f1ol',hu:'Magyar'})){
 context.settings.soupirLanguage=label;
 const keys=['council.hearings.result.appealRefunded','npc.lived.help.target.wary.alt1','npc.grievance.grudge'];
 rendered[lang]=Object.fromEntries(keys.map(k=>[k,setup.t(k,{amount:2,other:'Marin',day:12})]));
 const noun=lang==='fr'?'jeton':lang==='hu'?'zseton':lang==='es'?'ficha':'token';
 const sample=lang==='es'?'1 ficha(s)':'1 '+noun+'(s)';
 // English, French and Spanish suffixes; do not enforce Hungarian nonnumeric suffix syntax here.
 const one=setup.getTranslation('__plural_probe__',{},sample);
 assert(!one.includes('(s)'),`Optional suffix leaked in ${lang}`);
 if(lang==='fr') {
  assert.equal(setup.getTranslation('__plural_probe__',{},'0,60 jeton(s)'),'0,60 jeton');
  assert.equal(setup.getTranslation('__plural_probe__',{},'2 pomme(s)'),'2 pommes');
 }
 if(lang==='es') assert.equal(setup.getTranslation('__plural_probe__',{},'2 ficha(s)'),'2 fichas');
 if(lang==='en') assert.equal(setup.getTranslation('__plural_probe__',{},'2 token(s)'),'2 tokens');
 if(lang==='hu') assert.equal(setup.getTranslation('__plural_probe__',{},'2 zseton(s)'),'2 zseton');
}
assert.deepEqual(issues,[],`Full i18n checks detected ${issues.length} problems`);
const report={version:'0.2.136',languageCounts:Object.fromEntries(languages.map(l=>[l,Object.keys(dictionaries[l]).length])),distinctKeys:enKeys.length,entries,checks,nativeUiKeys:nativeKeys.length,nativeUiEntries:nativeKeys.length*languages.length,spokenDialogueKeys:dialogueKeys.length,esLiteralTokens:esLiteralTokens.length,esTuPersona:esTuPersona.length,dynamicFamilies:dyn.familyCount,passed:true,rendered};
const output=process.env.QA_I18N_REPORT||path.resolve('../qa/i18n-full-136.json');
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,JSON.stringify(report,null,2));
console.log(`PASS: ${entries} translations, ${enKeys.length} keys, 4 languages, placeholders and live rendering`);
console.log(`PASS: ${dialogueKeys.length} narrative keys scanned for spoken counters`);
console.log(`Report: ${output}`);
