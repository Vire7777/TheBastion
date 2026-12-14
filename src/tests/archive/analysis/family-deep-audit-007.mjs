#!/usr/bin/env node
/* v0.2.007: deep kinship and deuil contract on a fresh 180-day world.
 * No synthetic relatives, no loss reactions from mere household membership. */
import fs from 'node:fs';
import path from 'node:path';
import {loadAndValidateManifest,createBundle} from '../../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../../runtime-fixture.mjs';
const days=Number(process.argv[2]||180),seed=process.argv[3]||'family-007-A';
const {setup,State}=createRuntime(createBundle(loadAndValidateManifest(),{developerTools:true}));
const B=setup.BurnerPopulation;
State.variables=baseVariables(setup,{rngState:{version:1,seed,counters:{},persistent:{}},day:1,hour:7,minute:0,bastionMapSeen:true});
B.onTimeStep();
const errors=[],weekly=[];
function audit(day){
 const alive=B.alive(),seen=new Map(),familyGroups=new Map();
 for(const p of alive){
  const fid=p.familyId||`id:${p.id}`;
  familyGroups.set(fid,(familyGroups.get(fid)||0)+1);
  for(const loss of p.state?.burnerLosses||[]){
   const missing=setup.NPCState.personById(loss.personId);
   if(!missing || missing.alive!==false || missing.disappearance?.by!=='burners'){
    errors.push(`J${day} ${p.id} loss ${loss.personId} does not exist`);continue;
   }
   const links=(p.socialLinks||[]).filter(l=>l.targetId===loss.personId);
   const roles=new Set(links.flatMap(l=>l.roles||[]));
   if(loss.memberRole==='parent'){
    if(!roles.has('parent') || p.age<missing.age+15)
     errors.push(`J${day} ${p.id} false parent of ${missing.id}`);
    seen.set(missing.id,(seen.get(missing.id)||0)+1);
   } else if(![...roles].some(role=>['child','sibling','spouse','partner','missingPartner'].includes(role))) {
    errors.push(`J${day} ${p.id} false sibling/partner/child relation to ${missing.id}`);
   }
  }
 }
 for(const [id,n] of seen) if(n>2) errors.push(`J${day} ${id} has ${n} mourning parents`);
 weekly.push({day,alive:alive.length,largestHousehold:Math.max(...familyGroups.values()),
  numberOfHouseholds:familyGroups.size,parentsGrieving:[...seen.values()].reduce((a,b)=>a+b,0),errors:errors.length});
}
for(let day=2;day<=days;day++){
 setup.WorldState.setClock(day,7,0);setup.WorldTimeHooks.run(1440);
 if(day%7===0 || day===days) audit(day);
 if(day%28===0) process.stderr.write(`family audit J${day}/${days} violations=${errors.length}\n`);
}
const result={version:setup.GAME_VERSION,seed,days,alive:B.alive().length,
 lost:B.state().losses.reduce((sum,loss)=>sum+loss.ids.length,0),
 errors,checks:weekly};
const output=path.resolve('../qa/family-deep-180-007.json');
fs.writeFileSync(output,JSON.stringify(result,null,2));
console.log(JSON.stringify({...result,checks:undefined}));
if(errors.length) process.exitCode=1;
