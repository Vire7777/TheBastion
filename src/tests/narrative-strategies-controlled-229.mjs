#!/usr/bin/env node
/* Deterministic branch comparison. This is NOT a 60-day full-game loop.
 * A real generated adult pair is selected in two different worlds and one
 * actual, money-docking workplace incident is created through NPCAutonomy.
 * The three possible player policies branch from identical initial worlds;
 * unresolved pressure gets its NPC-only day-9 ending and memories are
 * validated at day 60 after JSON save/reload. A deterministic high-quality
 * statement and successful bargaining roll isolate action consequences. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBundle, loadAndValidateManifest } from '../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from './runtime-fixture.mjs';
const SRC=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const bundle=createBundle(loadAndValidateManifest());
const doc=['# SOUPIR: The Bastion — trois comportements de joueur (contrôle v0.1.229)','',
'Comparaison contrôlée, NON une simulation complète de survie ni une preuve d’équilibrage sur 60 jours.',
'Pour chaque monde, un couple de PNJ adultes admissibles est choisi dans les 130 habitants générés. Le même incident professionnel et la même rumeur sont créés par les API réelles pour les trois branches. Un témoignage direct et la réussite du marchandage sont rendus déterministes uniquement pour isoler les conséquences possibles des choix.',
'Au jour 9, l’affaire encore ouverte reçoit une issue autonome ; au jour 60, les souvenirs sont contrôlés après une sérialisation JSON analogue à la sauvegarde v3. Les journées intermédiaires ne simulent PAS tout le Bastion.',''];
for(const seed of ['soupir-229-A','soupir-229-B']){
  doc.push('## Monde '+seed,'');
  for(const policy of ['aider','exploiter','ignorer']){
    const {setup,State}=createRuntime(bundle);
    State.variables=baseVariables(setup,{day:1,locationId:6,bastionMapSeen:true,money:65,
        npcPopulation:[],rngState:{version:1,seed,counters:{},persistent:{}}});
    State.passage='NarrativeOpportunityCompare';
    const population=setup.NPC.ensurePopulation();
    setup.WorldState.setClock(2,9,0);
    let pick=null;
    for(const holder of population){
      if(!setup.NPCLife.adult(holder))continue;
      for(const link of setup.NPCAutonomy.links(holder)){
        const victim=setup.NPCState.personById(link.targetId);
        if(victim&&setup.PowerLevers.sources(holder,victim,2).some(x=>x.type==='professional')){
          pick={holder,victim,link}; break;
        }
      }
      if(pick)break;
    }
    if(!pick)throw new Error('No generated adult professional pair for '+seed);
    const previous=setup.NPCAutonomy.random;
    let record,rumour;
    try{setup.NPCAutonomy.random=()=>0;
      record=setup.NPCAutonomy.perform({actor:pick.holder,target:pick.victim,link:pick.link,
         kind:'wagePressure',leverage:'professional',amount:0},2);
      rumour=setup.Rumours.activePublishedFacts().find(x=>x.id==='social:'+record.id);
    }finally{setup.NPCAutonomy.random=previous;}
    if(!record||!rumour)throw new Error('Real pressure or public rumour missing');
    setup.WorldState.setClock(3,10,0);
    setup.Rumours.recordKnowledge(rumour,'passing','street');
    const originalAdvance=setup.GameTime.advance;
    let minutes=0;
    setup.GameTime.advance=n=>{minutes+=Number(n)||0;};
    let action='none',text='';
    const prevRoll=setup.NarrativeOpportunities.roll;
    try{
      if(policy!=='ignorer'){
        setup.NarrativeOpportunities.roll=()=>0;
        setup.NarrativeOpportunities.firsthand(record.id,pick.victim.id);
        const verb=policy==='aider'?'help':'silence';
        if(!setup.NarrativeOpportunities.available(setup.NarrativeOpportunities.caseFor(record.id)).includes(verb))
          throw new Error('Contextual player option missing: '+verb);
        action=verb;
        text=setup.NarrativeOpportunities.act(record.id,verb);
      }
    }finally{setup.NarrativeOpportunities.roll=prevRoll;setup.GameTime.advance=originalAdvance;}
    const beforeOutcome={playerCoins:setup.Economy.tokens(),wageUntil:pick.victim.state.socialWageDockUntil,
       unresolved: Boolean(setup.PowerLevers.state().pending.find(x=>x.id===record.id && !x.resolved)),
       trustWorker: Number(pick.victim.playerRelation?.trust)||0,
       trustHolder: Number(pick.holder.playerRelation?.trust)||0,
       councilStanding: Number(setup.Reputation.district.get(4))||0,
       caseChoice:setup.NarrativeOpportunities.decision(record.id)?.choice||'none'};
    setup.WorldState.setClock(9,11,0);
    const npcEnding=setup.NarrativeOpportunities.onDay();
    const pending=setup.PowerLevers.state().pending.find(x=>x.id===record.id);
    const marker=setup.NarrativeOpportunities.decision(record.id);
    const newRumour=setup.Rumours.activePublishedFacts().find(x=>x.id==='opportunity:end:'+record.id);
    State.variables=JSON.parse(JSON.stringify(State.variables));
    setup.WorldState.setClock(60,10,0);
    const remembered=setup.NPCLife.hasTag(pick.victim.id,'wagesWithheld');
    const known=setup.EventLedger.knows(record.id,'player');
    const lasting=setup.NarrativeOpportunities.decision(record.id);
    doc.push(`### ${policy}`,'',
      `- PNJ : ${setup.NPC.displayName(pick.holder)} → ${setup.NPC.displayName(pick.victim)} ; événement ${record.id}.`,
      `- Décision : ${action} ; réponse : ${String(text).slice(0,150)||'aucune'}.`,
      `- Jetons du joueur au jour 3 : ${beforeOutcome.playerCoins} ; minutes dépensées : ${minutes}.`,
      `- Retenue de paie jusqu'au jour ${beforeOutcome.wageUntil}; affaire encore ouverte après intervention : ${beforeOutcome.unresolved}.`,
      `- Confiance de l'ouvrier envers le joueur : ${beforeOutcome.trustWorker} ; confiance du supérieur : ${beforeOutcome.trustHolder} ; position au Conseil : ${beforeOutcome.councilStanding}.`,
      `- Jour 9 : ${npcEnding} intervention autonome ; marqueur final : ${marker?.outcome||'aucun'} ; rumeur de conclusion : ${Boolean(newRumour)}.`,
      `- Jour 60 : souvenir de la retenue ${remembered}; joueur informé de l'incident ${known}; choix sauvegardé ${lasting?.choice||'aucun'}.`,
      '');
    if(!remembered||!known||!newRumour)throw new Error('Required memory or rumour missing for '+policy+' '+seed);
    console.log(`${seed} ${policy}: ${setup.NPC.displayName(pick.victim)}, tokens=${beforeOutcome.playerCoins}, action=${action}, autonomy=${npcEnding}, memory=${remembered}`);
  }
}
const out=process.env.AUDIT_OUT||path.resolve(SRC,'build','rapport-strategies-controlees-v229.md');
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,doc.join('\n')+'\n');console.log(out);
