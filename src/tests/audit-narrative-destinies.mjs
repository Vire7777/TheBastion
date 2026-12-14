#!/usr/bin/env node
/* Human-readable developer audit. This deliberately knows private event truth.
 * It does NOT claim that the player overheard those deeds. NPC social days
 * progress individually; the player's full 15-minute survival is not run. */
import fs from 'node:fs';
import { loadAndValidateManifest, createBundle } from '../build/javascript-tools.mjs';
import { createRuntime, baseVariables } from './runtime-fixture.mjs';
const bundle=createBundle(loadAndValidateManifest());
const seeds=String(process.env.AUDIT_SEEDS || 'destin-seed-A,destin-seed-B').split(',').filter(Boolean);
const totalDays=Math.max(10,Math.min(90,Number(process.env.AUDIT_DAYS)||60));
const md=[`# SOUPIR v0.1.237 — destins, ${seeds.length} monde(s), ${totalDays} jours`,'',
    'Audit du moteur social sur populations naturelles de 180 habitants. Chaque jour est résolu séparément, mais **la survie intégrale du joueur, les trajets et les emplois ne sont pas simulés**.',
    'Les causes ci-dessous sont celles du moteur, visibles seulement pour les développeurs. Le joueur doit réellement entendre une rumeur ou discuter avec un protagoniste pour apprendre un événement. Les voix illustrent des conversations possibles et non des paroles déjà entendues.',''];
for(const seed of seeds){
  const {setup,State}=createRuntime(bundle);
  State.variables=baseVariables(setup,{day:1,hour:9,minute:0,locationId:4,location:'centralSquare',
      npcPopulation:[],money:75,rngState:{version:1,seed,counters:{},persistent:{}}});
  setup.NPC.ensurePopulation();
  const start=JSON.stringify(State.variables).length;
  const all=[];
  let quiet=0;
  let overheard=0,spoken=0;
  for(let day=2;day<=totalDays;day++){
    setup.WorldState.setClock(day,10,0);
    const serial=setup.EventLedger.ensure().nextSerial;
    const count=setup.SocialFabric.runProducer("npcSocialAutonomy");
    if(!count)quiet++;
    const ledger=setup.EventLedger.ensure();
    const fresh=[...ledger.records,...Object.values(ledger.archive)]
      .filter(x=>x&&x.source==='npcAutonomy'&&x.serial>=serial)
      .sort((a,b)=>a.serial-b.serial);
    all.push(...fresh);
    // A limited simulated visitor asks about ONE genuine continuation on the
    // same day it is conversationally available. Never mark a hypothetical
    // script as heard; ask() must teach a real EventLedger perception.
    if(day%7===0){
      const persons=setup.NPCState.population().filter(p=>setup.NPCAutonomy.available(p,day));
      const witness=persons.find(p=>setup.NPCContinuity.memory(p));
      if(witness){const event=setup.NPCContinuity.memory(witness);
        const account=event && setup.NPCContinuity.ask(witness,event.id);
        if(account?.text && setup.NPCContinuity.observeDisplayed(account,account.text,witness)
            && setup.EventLedger.knows(event.id,'player')) spoken++;
      }
    }
    for (const location of day%2===0?[4,9]:[6,10]) {
      if(Number(setup.WorldState.locationId())!==location) continue;
      const heard=setup.ResidentEchoes.prepare(location,true);
      if(heard?.text && setup.ResidentEchoes.commitRendered(heard,
          {isConnected:true,textContent:heard.text})) overheard++;
    }
    setup.NPCAutonomy.prune(day);
    if(day%15===0) console.error(seed,'day',day,'records',all.length);
  }
  const byId=new Map(all.map(e=>[e.id,e]));
  const names=id=>{const p=setup.NPCAutonomy.person(id);return p?`${p.firstName} ${p.lastName}`:String(id);};
  const continued=all.filter(e=>e.truth?.reasonEventId&&byId.has(e.truth.reasonEventId));
  const kinds={};for(const e of all)kinds[e.type]=(kinds[e.type]||0)+1;
  const people=new Map();for(const e of all)for(const id of e.actorIds||[]) {
    if(!people.has(id))people.set(id,[]);people.get(id).push(e);
  }
  const direct=new Map();for(const e of all)if(e.truth?.reasonEventId){
    if(!direct.has(e.truth.reasonEventId))direct.set(e.truth.reasonEventId,[]);
    direct.get(e.truth.reasonEventId).push(e);
  }
  const chains=[];
  for(const e of all){
    if(e.truth?.reasonEventId && byId.has(e.truth.reasonEventId))continue;
    const unfold=(curr,stack)=>{
      const children=direct.get(curr.id)||[];
      if(!children.length) {if(stack.length>=2)chains.push(stack);return;}
      for(const next of children)unfold(next,[...stack,next]);
    };
    unfold(e,[e]);
  }
  chains.sort((a,b)=>b.length-a.length||(b.at(-1).day-b[0].day)-(a.at(-1).day-a[0].day));
  const distinct=Object.keys(kinds).length;
  const size=JSON.stringify(State.variables).length;
  const actorAdults=all.every(e=>(e.actorIds||[]).every(id=>setup.NPCLife.adult(setup.NPCAutonomy.person(id))));
  md.push(`## ${seed}`,'',`- **${all.length} actes** répartis en **${distinct} catégories**, ${quiet} journées sans acte.`,
    `- **${continued.length} continuations** directement liées à un acte antérieur encore identifié ; ${chains.length} chaînes d'au moins deux actes ; ${chains.filter(c=>c.length>=3).length} chaînes d'au moins trois étapes.`,
    `- ${[...people.values()].filter(list=>list.length>=3).length} habitants impliqués dans au moins trois actes, sans prétendre que ceux-ci composent tous une biographie cohérente.`,
    `- Bot de visite limitee: ${overheard} rumeurs effectivement apprises et ${spoken} continuations racontees par un protagoniste (simulation sociale, pas de deplacements reels).`,
    `- ${actorAdults?'Aucun mineur dans les actes enregistrés':'ALERTE : mineur détecté'}. Croissance de l'état brut ${((size/start-1)*100).toFixed(1)} % (mesure distincte du test Chromium).`,
    `- Répartition : ${Object.entries(kinds).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} ${v}`).join(', ')}.`,
    '', '### Enchaînements factuels', '');
  for(const chain of chains.slice(0,10)){
    md.push(`- **${names(chain[0].actorIds[0])} / ${names(chain[0].actorIds[1])}** : ${chain.map(e=>`J${e.day} ${e.type}`).join(' → ')}.`);
    const last=chain.at(-1);
    if(setup.NPCContinuity.is(last.type)){
      const a=setup.NPCAutonomy.person(last.truth.actorId),b=setup.NPCAutonomy.person(last.truth.targetId);
      const key=`npc.continuity.account.${last.type}.actor`;
      const script=setup.translations.fr[key];
      if(a&&b&&script){
        const voice=script.replace(/\{other\}/g,names(b.id))
          .replace(/\{originDay\}/g,String(last.truth.reasonDay||0))
          .replace(/\{day\}/g,String(last.day));
        md.push(`  - Voix potentielle de ${names(a.id)} : ${voice}`);
      }
    }
  }
  if(!chains.length)md.push('- Aucune chaîne complète dans cet échantillon.');
  md.push('', '### Personnages les plus actifs (fréquence, pas note littéraire)', '');
  for(const [id,events] of [...people.entries()].sort((a,b)=>b[1].length-a[1].length).slice(0,6)){
    md.push(`- **${names(id)}** : ${events.length} actes ; ${events.slice(0,9).map(e=>`J${e.day} ${e.type}`).join(', ')}.`);
  }
  md.push('');
  fs.writeFileSync(process.env.AUDIT_REPORT || '/mnt/data/bastion_237/rapport-destins-v237.md',md.join('\n')+'\n');
}
const file=process.env.AUDIT_REPORT || '/mnt/data/bastion_237/rapport-destins-v237.md';
fs.writeFileSync(file,md.join('\n')+'\n');
console.log(file);
