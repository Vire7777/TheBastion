#!/usr/bin/env node
/* 60-day SOCIAL world model, not 60 days of full player survival.
 * Uses the real NPCAutonomy onTimeStep, NPC population and EventLedger.
 * Different cohort from the 45-day survival audit; outputs all milestones. */
import {loadAndValidateManifest,createBundle} from '../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from './runtime-fixture.mjs';
import {narrativeBot} from './narrative-quality-bot-248.mjs';
import {performance} from 'node:perf_hooks';
import {selectAuditLanguage} from './qa-language-052.mjs';
const args=process.argv;
const seed=(args.includes('--cohort') ? args[args.indexOf('--cohort')+1] : 'W1');
const days=Number(args.includes('--days') ? args[args.indexOf('--days')+1] : 60);
if(!Number.isInteger(days)||days<1||days>180)throw new Error('Expected 1..180 days');
const began=performance.now();
const {setup,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
const requestedLocale=(args.includes('--language') ? args[args.indexOf('--language')+1] : 'fr');
const qaLocale=selectAuditLanguage(setup,context,requestedLocale);
State.variables=baseVariables(setup,{rngState:{version:1,seed:`bastion-social-249:${seed}`,counters:{},persistent:{}},
    day:1,hour:8,minute:0,location:'centralSquare',locationId:4,
    bastionMapSeen:true,npcPopulation:[]});
State.passage='BastionCentralSquare';
setup.NPC.ensurePopulation();
const policy=(args.includes('--policy') ? args[args.indexOf('--policy')+1] : 'curious');
const bot=narrativeBot(setup,State,context,{seed,policy});
const timeline=[];
setup.SocialFabric.runProducer("npcSocialAutonomy");
for(let day=1;day<=days;day++){
    setup.WorldState.setClock(day,8,0);
    const acts=setup.SocialFabric.runProducer("npcSocialAutonomy");
    const ledger=setup.EventLedger.ensure();
    const records=[...ledger.records,...Object.values(ledger.archive)].filter(Boolean);
    bot.visit(2);
    timeline.push({day,acts,recorded:records.filter(r=>r.source==='npcAutonomy'&&Number(r.day)===day).length,
        causal:records.filter(r=>r.source==='npcAutonomy'&&Number(r.day)===day&&r.truth?.reasonEventId).length});
}
const stats=bot.summary();
console.log(JSON.stringify({gameVersion:setup.GAME_VERSION,kind:'social-only',seed,days,qaLocale,
    residentCount:setup.NPCState.population().length,elapsedMs:Math.round(performance.now()-began),
    totalActs:timeline.reduce((a,x)=>a+x.acts,0),
    causalActs:timeline.reduce((a,x)=>a+x.causal,0),timeline,storyAudit:stats},null,2));
process.exit(0);
