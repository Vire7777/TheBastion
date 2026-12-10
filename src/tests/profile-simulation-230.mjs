#!/usr/bin/env node
/* Developer-only profile: actual 15-minute ticks and full adult population. */
import {performance} from 'node:perf_hooks';
import {createBundle,loadAndValidateManifest} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest()));
State.variables=baseVariables(setup,{day:4,hour:21,minute:0,locationId:4,location:'centralSquare',money:100,health:100,hunger:5,thirst:5,fatigue:10,stress:10,bastionMapSeen:true,survivalState:{sleeping:true}});
State.passage='BastionHome';setup.NPC.ensurePopulation();
const rows=new Map();
const wrap=(obj,key,label)=>{let fn=obj?.[key];if(typeof fn!=='function')return;obj[key]=function(...args){let start=performance.now();try{return fn.apply(this,args);}finally{const row=rows.get(label)||{ms:0,n:0};row.ms+=performance.now()-start;row.n++;rows.set(label,row);}}};
wrap(setup.SocialFabric,'runProducer','SocialFabric021.runProducer');wrap(setup.NPCAutonomy,'step','NPCAutonomy.step');wrap(setup.NPCAutonomy,'candidates','NPCAutonomy.candidates');wrap(setup.NPCAutonomy,'links','NPCAutonomy.links');wrap(setup.NPCAutonomy,'candidate','NPCAutonomy.candidate');wrap(setup.PowerLevers,'proposals','PowerLevers.proposals');wrap(setup.NPCEconomy,'target','NPCEconomy.target');wrap(setup.NPCEconomy,'profile','NPCEconomy.profile');wrap(setup.NPCEconomy,'spareStockTargets','NPCEconomy.spareStockTargets');wrap(setup.NPCState,'population','NPCState.population');wrap(setup.NPCState,'personById','NPCState.personById');wrap(setup.NPC,'advance','NPC.advance');wrap(setup.NPC,'updateAllLocations','NPC.updateAllLocations');wrap(setup.NPC,'determineLocationAndActivity','NPC.determineLocationAndActivity');wrap(setup.NPC,'maybeCreateCondition','NPC.maybeCreateCondition');wrap(setup.NPC,'updateMood','NPC.updateMood');wrap(setup.WorldTimeHooks,'run','TimeHooks.run');
for(const hook of setup.WorldTimeHooks._hooks) { const callback=hook.callback;hook.callback=function(...args){let start=performance.now();try{return callback(...args);}finally{const label='hook:'+hook.id;const row=rows.get(label)||{ms:0,n:0};row.ms+=performance.now()-start;row.n++;rows.set(label,row);}};}
const start=performance.now();const result=setup.GameTime.advance(480,{source:'rest',sleeping:true});
console.log(JSON.stringify({elapsedMs:Math.round(performance.now()-start), result, profile:[...rows.entries()].sort((a,b)=>b[1].ms-a[1].ms).map(([label,v])=>({label,ms:Math.round(v.ms),runs:v.n}))},null,2));
