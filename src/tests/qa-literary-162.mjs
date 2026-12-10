#!/usr/bin/env node
// Compare a literary pass against the extracted v0.2.161 baseline.
// Usage: node src/tests/qa-literary-162.mjs BASELINE_PROJECT CHECKPOINT_STATE OUTPUT_JSON
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {collectTranslationAssignments} from '../build/i18n-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
const [baseRoot,historyRoot,output]=process.argv.slice(2);
if(!baseRoot || !historyRoot || !output) throw new Error('Provide baseline project, checkpoint state and output JSON.');
const curr=loadAndValidateManifest();
const prev=loadAndValidateManifest(path.resolve(baseRoot,'src/build/javascript-manifest.json'));
// loadAndValidateManifest throws if validation fails.
const current=createRuntime(createBundle(curr));
const before=createRuntime(createBundle(prev));
const plain=x=>JSON.parse(JSON.stringify(x));
const report={version:'0.2.162',scope:'Authored runtime text, code isolation, forced branch differential tests. Not a full campaign or native browser persistence test.',authoring_matches:0,language_key_counts:{},unchanged_code_modules:0,allowed_code_changes:[],scenario_comparisons:0,results:[]};
const expected={};
for(const dir of fs.readdirSync(path.join(historyRoot,'history')).sort()) {
 const file=path.join(historyRoot,'history',dir,'AUTHORING.json');
 if(!fs.existsSync(file)) continue;
 const d=JSON.parse(fs.readFileSync(file,'utf8'));
 for(const [lang,values] of Object.entries(d.values||{})) for(const [key,text] of Object.entries(values)) expected[lang+':'+key]={lang,key,text};
}
for(const e of Object.values(expected)) {
 assert.equal(current.setup.translations[e.lang][e.key],e.text,`runtime overwritten: ${e.lang}:${e.key}`);
 report.authoring_matches++;
}
for(const lang of ['fr','en','es','hu']) {
 const a=Object.keys(before.setup.translations[lang]).sort(),b=Object.keys(current.setup.translations[lang]).sort();
 assert.deepEqual(a,b,`translation keys changed ${lang}`);
 report.language_key_counts[lang]=b.length;
}
function strip(module) {
 let text=module.source;
 const spans=collectTranslationAssignments([module]).sort((a,b)=>b.openIndex-a.openIndex);
 for(const b of spans) text=text.slice(0,b.openIndex)+'{ /* translation table */ }'+text.slice(b.closeIndex+1);
 return text;
}
const prevModules=new Map(prev.moduleSources.map(m=>[m.path,m]));
for(const m of curr.moduleSources) {
 const old=prevModules.get(m.path);assert.ok(old,`unregistered new gameplay module ${m.path}`);
 if(strip(m)===strip(old)) report.unchanged_code_modules++;
 else {
  assert.equal(m.path,'40-world/10-world-system.js','Unexpected non-translation gameplay change');
  const start='    if (settings.locked) {\n        const firstAction = content.querySelector("button:not([disabled])");';
  assert.ok(old.source.includes(start));
  assert.ok(m.source.includes('if (dialog.classList.contains("context-event-modal"))'));
  report.allowed_code_changes.push(m.path);
 }
}
// Use identical serialized resident state, generated once. Population has no new
// translation-dependent origin story in this fixture and no random test outcomes.
before.State.variables=baseVariables(before.setup,{money:5,day:12,hour:11,locationId:7});before.State.passage='AutomatedTest';
before.setup.NPC.ensurePopulation();
const seed=plain(before.State.variables);
const people=seed.npcPopulation.filter(p=>p.alive!==false && p.age>=18).slice(0,3);
assert.equal(people.length,3);
const languages={fr:'Fran\u00e7ais',en:'English',es:'Espa\u00f1ol',hu:'Magyar'};
const scenarios=[];
for(const [choice,success] of [[0,true],[0,false],[1,true],[1,false],[2,true],[2,false],[3,true],[4,true]]) scenarios.push({stage:'initial',choice,success,money:5});
for(const sharePromised of [false,true]) for(const sameVendor of [false,true]) for(const [choice,success] of [[0,true],[0,false],[1,true],[1,false],[2,true],[3,true]]) scenarios.push({stage:'market',choice,success,money:5,sharePromised,sameVendor});
for(const money of [0,3,6]) for(const [choice,success] of [[0,true],[0,false],[1,true],[1,false],[2,true],[3,true],[3,false]]) scenarios.push({stage:'owner',choice,success,money});
function run(rt,s,lang) {
 const {setup,State,context}=rt;
 State.variables=plain(seed);State.variables.money=s.money;State.passage='AutomatedTest';
 context.settings.soupirLanguage=languages[lang];
 const SA=setup.StoryArcs;const thief=setup.NPC.personById(people[0].id),owner=setup.NPC.personById(people[1].id);
 const vendor=setup.NPC.personById(people[s.sameVendor?0:2].id);
 const buttons=[];let result=null,lead='';
 setup.ContextEvents.openScene=(_title,render)=>render(context.document.createElement('div'));
 setup.ContextEvents.paragraph=(_c,t)=>{lead=String(t);return context.document.createElement('p');};
 setup.ContextEvents.addButton=(_c,label,handler,options)=>{buttons.push({label,handler,disabled:!!options?.disabled});return {};};
 SA.resolve=()=>({success:s.success,margin:s.success?3:-3});
 SA.finish=(_i,key,outcome,tone,values)=>{result={key,outcome,tone,values:plain(values||{})};return true;};
 if(s.stage!=='initial') {
  SA.startLocker47(thief,!!s.sharePromised,owner.id);
  // Serialization round-trip before a follow-up, without reassigning the cast.
  State.variables=plain(State.variables);
 }
 const instance={id:'qa-literary-162',eventId:'arc_locker47',instanceId:'qa-literary-162',actorIds:[thief.id],ownerId:owner.id};
 if(s.stage==='initial') SA.openLocker47(instance);
 else if(s.stage==='market') SA.openLocker47Market({...instance,eventId:'arc_locker47_market',actorIds:[vendor.id]});
 else SA.openLocker47Owner({...instance,eventId:'arc_locker47_owner',actorIds:[owner.id]});
 assert.equal(buttons.length,s.stage==='initial'?5:4,'choice count');
 assert.ok(!buttons[s.choice].disabled,'choice unexpectedly disabled');
 assert.ok(lead.length>30 && !/\{[a-zA-Z_]+\}/.test(lead),'opening missing / unresolved actor');
 buttons[s.choice].handler();assert.ok(result,'no result returned');
 const text=setup.t(`${result.key}.result.${result.outcome}`,result.values);
 assert.ok(text.length>30 && !/\{[a-zA-Z_]+\}/.test(text),'result missing / unresolved variables');
 const state=plain(State.variables);
 if(s.stage==='owner' && (s.choice===2 || s.choice===1 && !s.success)) {
  assert.equal(result.values.paid,Math.min(6,s.money));
  assert.equal(result.values.owed,Math.max(0,6-s.money));
 }
 return {state,result,choiceLabels:buttons.map(b=>b.label)};
}
for(const [lang] of Object.entries(languages)) for(const s of scenarios) {
 const a=run(before,s,lang),b=run(current,s,lang);
 assert.deepEqual(b,a,JSON.stringify({lang,...s}));
 report.scenario_comparisons++;
 report.results.push({lang,...s,outcome:b.result.outcome,pass:true});
}
report.status='pass';
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,results:report.results.length+' detailed results in JSON'},null,2));
