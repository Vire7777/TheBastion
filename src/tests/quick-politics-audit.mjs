import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
const bundle=createBundle(loadAndValidateManifest(),{developerTools:true});
const rows=[];
for(let i=1;i<=16;i++){
 const {setup,State}=createRuntime(bundle);
 State.variables=baseVariables(setup,{day:1,hour:12,minute:0,bastionMapSeen:true,rngState:{version:1,seed:`politics-audit-${i}`,counters:{},persistent:{}}});
 const C=setup.CouncilHouse;
 const p=C.ensurePolitics();
 const council=p.councilIds.map(id=>setup.NPC.personById(id));
 const honest=council.filter(x=>Number(x.personality?.honesty)>=70).length;
 const less=council.filter(x=>Number(x.personality?.honesty)<70).length;
 rows.push({seed:i,founders:p.founderIds.length,integrity70:honest,sub70:less,values:council.map(x=>Math.round(x.personality?.honesty||50)),bossIsMember:p.councilIds.includes(C.councilBossId())});
}
console.log(JSON.stringify(rows,null,2));
