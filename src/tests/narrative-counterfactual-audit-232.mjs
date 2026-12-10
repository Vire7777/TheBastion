#!/usr/bin/env node
/* A reproducible causal audit: generate a FULL natural 130-person population,
 * find the FIRST newly published pressure where a real witness could be asked,
 * then fork the same v3 save. Both branches share witness cooperation and RNG.
 * Only one branch gives money; NPC social days run continuously for X+30.
 * Does not simulate the player's hunger/job, nor claim the hero happened to
 * overhear the rumour; the discovery is held equal for causal identification. */
import fs from 'node:fs';
import { createBundle, loadAndValidateManifest } from '../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from './runtime-fixture.mjs';

const validation = loadAndValidateManifest();
const bundle=createBundle(validation);
const seeds=process.env.AUDIT_SEEDS ? process.env.AUDIT_SEEDS.split(',').filter(Boolean)
 : ['natural-world-alpha','natural-world-beta','natural-world-gamma'];
const rows=[];
for(const seed of seeds){
 const {setup,State}=createRuntime(bundle);
 State.variables=baseVariables(setup,{rngState:{version:1,seed,counters:{},persistent:{}},
  day:1,hour:9,minute:0,locationId:4,location:'centralSquare',npcPopulation:[],money:80,
  fatigue:0,hunger:0,thirst:0});
 const population=setup.NPC.ensurePopulation();
 setup.SocialFabric.runProducer("npcSocialAutonomy");
 let choice=null;
 const start=Date.now();
 for(let day=2;day<=48 && !choice;day++){
   setup.WorldState.setClock(day,10,0);
   setup.NarrativeOpportunities.onDay();
   setup.SocialFabric.runProducer("npcSocialAutonomy");
   const facts=setup.Rumours.activePublishedFacts().filter(x=>x.source==='npcAutonomy'
    && Number(x.day)===day && ['wagePressure','serviceDemand','bedThreat'].includes(x.values?.claimKind));
   choice=facts.find(f=>{
    const actor=setup.NPCAutonomy.person(f.values.actorId);
    const target=setup.NPCAutonomy.person(f.values.targetId);
    return target && actor && setup.NPCAutonomy.available(target,day) && setup.NPCAutonomy.available(actor,day)
      && setup.NPCAutonomy.links(target).some(link=>Number(link.trust)>=5 && link.targetId!==actor.id
         && ['friend','bestFriend','coworker','neighbour','partner','spouse','sibling'].some(role=>link.roles.includes(role)));
   })||null;
 }
 if(!choice){rows.push({seed,population:population.length,problem:'No first eligible, published natural pressure within 48 days',seconds:+((Date.now()-start)/1000).toFixed(2)});continue;}
 setup.Rumours.recordKnowledge(choice,'passing','street');
 const id=choice.values.eventId;
 const victimId=choice.values.targetId;
 const current=setup.WorldState.currentDay();
 const victim=setup.NPCAutonomy.person(victimId);
 const oldRoll=setup.NarrativeOpportunities.roll;
 setup.NarrativeOpportunities.roll=()=>0;
 try{setup.NarrativeOpportunities.firsthand(id,victimId);}finally{setup.NarrativeOpportunities.roll=oldRoll;}
 const caseFile=setup.NarrativeOpportunities.caseFor(id);
 if(!caseFile||!setup.NarrativeOpportunities.available(caseFile).includes('help')){
  rows.push({seed,population:population.length,day:current,problem:'Discovered incident did not unlock help'});continue;
 }
 const saved=JSON.stringify(State.variables);
 const branches=[];
 for(const branch of ['ignore','help']){
  State.variables=JSON.parse(saved);
  let action=null;
  const before=setup.Economy.tokens();
  if(branch==='help')action=setup.NarrativeOpportunities.act(id,'help');
  const after=setup.Economy.tokens();
  // Action has actually advanced the game 15 minutes when it occurs.
  State.variables=JSON.parse(JSON.stringify(State.variables));
  for(let day=current+1;day<=current+30;day++){
   setup.WorldState.setClock(day,10,0);
   setup.NarrativeOpportunities.onDay();
   setup.SocialFabric.runProducer("npcSocialAutonomy");
  }
  const events=setup.EventLedger.forActor(victimId,{sinceDay:current+1,limit:150,internal:true});
  const causal=events.filter(event=>event.source==='npcAutonomy' && event.truth
      && event.truth.reasonEventId===`npc-opportunity:${id}:help`);
  const memory=setup.NarrativeOpportunities.remember(setup.NPCAutonomy.person(victimId),id).text;
  branches.push({branch,action,tokenDelta:after-before,events:events.length,causal:causal.map(e=>({id:e.id,day:e.day,type:e.type,target:e.truth?.targetId})),
   remembers:memory!==setup.NarrativeOpportunities.text('unavailable')?memory:null,
   savedBytes:JSON.stringify(State.variables).length});
 }
 rows.push({seed,population:population.length,day:current,incident:choice.values.claimKind,
  victim:setup.World.personName(setup.NPCAutonomy.person(victimId)),id,branches,
  differentNPCActs:branches[1].causal.length>0 && branches[0].causal.length===0,
  day30Remembers:!!branches[1].remembers&&!branches[0].remembers,
  seconds:+((Date.now()-start)/1000).toFixed(2)});
 console.log(seed,JSON.stringify({day:current,incident:choice.values.claimKind,causal:branches[1].causal.length,remember:!!branches[1].remembers,seconds:rows.at(-1).seconds}));
}
console.log(JSON.stringify({version:validation.gameVersion,rows},null,2));
const report=process.env.AUDIT_REPORT;
if(report){
 const md=['# SOUPIR — audit causal naturel v0.1.232','',
   `${rows.length} graine(s) distincte(s) et populations naturelles (~130 habitants). Chaque monde est simulé jusqu’à sa première affaire publique pertinente, sans inventer de PNJ ni forcer une pression.`,
   'Le même état sauvegardé v3 est cloné avant la décision. Une source est interrogée de façon coopérative dans les deux branches pour isoler l’effet du choix. Ensuite, 30 jours successifs de simulation sociale PNJ sont exécutés. **Il ne s’agit pas d’une simulation complète de survie du joueur**.', '',
   '| Monde | Jour de bifurcation | Affaire | Acte social distinct à J+30 | Souvenir prononçable | Temps CPU |',
   '|---|---:|---|---|---|---:|'];
 for(const r of rows){md.push(`| ${r.seed} | ${r.day??'—'} | ${r.incident??r.problem??'—'} | ${r.differentNPCActs?'oui':'non / non mesuré'} | ${r.day30Remembers?'oui':'non / non mesuré'} | ${r.seconds??0} s |`);}
 for(const r of rows){md.push(`\n## ${r.seed}\n`);
  if(r.problem){md.push(`Non concluant : ${r.problem}.`);continue;}
  md.push(`Affaire authentique ${r.id}, concernant ${r.victim} et apparue au jour ${r.day}.`);
  for(const b of r.branches){md.push(`\n**${b.branch}** : ${b.tokenDelta} jetons du joueur ; ${b.events} faits impliquant la victime dans les 30 jours ; état v3 brut ${b.savedBytes} caractères.`);
   md.push(`Actes liés causalement : ${b.causal.map(e=>`${e.type} vers ${e.target} au jour ${e.day}`).join(', ')||'aucun'}.`);
   if(b.remembers)md.push(`Souvenir oral possible : ${b.remembers}`);
  }
 }
 fs.writeFileSync(report,md.join('\n')+'\n');
}
if(rows.some(r=>r.problem))process.exitCode=2;
else if(rows.some(r=>!r.differentNPCActs||!r.day30Remembers))process.exitCode=1;
