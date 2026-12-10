#!/usr/bin/env node
import assert from 'node:assert/strict';
import {createBundle,loadAndValidateManifest} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const {setup:S,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
const P=S.ExpeditionTest349,W=P.world351,N=P.narrative362,Y=S.ExpeditionYard;
State.variables=baseVariables(S,{day:4,hour:11,locationId:2,money:45,bastionStatus:'resident'});
P.render=()=>{};
const clone=x=>JSON.parse(JSON.stringify(x));
const baseline=JSON.stringify(State.variables),defs=JSON.stringify([Y.SCENES,Y.LORE_INCIDENTS,Y.CONVOY_DILEMMAS]);
const missions=['rondeHarvest','huntingParty','salvageSweep','scoutRecon','merchantCaravan','supplyRun','aidConvoy','burnerTribute'];
const missionFor={ronde:'rondeHarvest',hunt:'huntingParty',salvage:'salvageSweep',convoy:'supplyRun'};
const targetKinds={rondeHarvest:['ronde'],huntingParty:['voilard','broutemousse'],salvageSweep:['ruins'],scoutRecon:['ruins']};
const outcomes=['exceptional','success','partial','failure','disaster'];
const band=o=>['exceptional','success'].includes(o)?'good':o==='partial'?'neutral':'bad';
const catalogue=N.catalogue();
assert.equal(catalogue.length,26);assert.equal(catalogue.reduce((n,e)=>n+e.choices.length,0),79);
assert.equal(catalogue.filter(e=>e.type==='base').length,12);assert.equal(catalogue.filter(e=>e.type==='incident').length,10);assert.equal(catalogue.filter(e=>e.type==='dilemma').length,4);
const langs={fr:'Français',en:'English',es:'Español',hu:'Magyar'};
function makeRun(e){
    const id=e.type==='base'?missionFor[e.category]:e.type==='dilemma'?Object.keys(Y.CONVOY_DILEMMAS).find(m=>Y.CONVOY_DILEMMAS[m].id===e.id):'supplyRun';
    const r=P.start(id,0);
    if(e.type==='base'&&r.mode==='hex'){
        const tile=r.tiles.find(t=>t.key!==r.truckKey&&targetKinds[id].includes(t.kind));assert(tile);
        r.position={q:tile.q,r:tile.r};r.narrative362.siteKey=tile.key;
        if(e.stage===2){r.loot=r.objectiveLoot=r.narrative362.siteLoot=2;r.lootByKind[tile.kind]=2;tile.exhausted=true;}
        return [r,{...e,tileKey:tile.key,kind:tile.kind}];
    }
    if(e.id==='humanTribute')r.phase='delivery';
    return [r,e];
}
let textChecks=0;
for(const [lang,name] of Object.entries(langs)){
    context.settings.soupirLanguage=name;
    for(const e of catalogue){
        const [r,event]=makeRun(e);
        const sceneKey=e.type==='base'?`expedition.scene.${e.category}.${e.id}`:`expedition.${e.type}.${e.id}.scene`;
        assert(S.translations[lang][sceneKey],`${lang} ${sceneKey}`);
        assert.equal(N.description(r,event),S.t(sceneKey,r.narrative362.tributeCounts||{}));textChecks++;
        for(const c of e.choices){
            const choiceKey=e.type==='base'?`expedition.choice.${e.category}.${c.id}`:`expedition.${e.type}.${e.id}.choice.${c.id}`;
            assert(S.translations[lang][choiceKey],`${lang} ${choiceKey}`);
            const skills=Object.keys(c.skills||{}).slice(0,3).map(id=>{assert(S.translations[lang][`skill.${id}.name`],`unknown skill ${id}`);return S.t(`skill.${id}.name`,{},id);}).join(', ');
            assert.equal(N.choiceText(event,c),S.t(choiceKey,{skills}));textChecks++;
            if(e.type!=='base')for(const o of c.fixedOutcome?[c.fixedOutcome]:outcomes){
                const key=e.type==='incident'?`expedition.incident.${e.id}.result.${band(o)}`:`expedition.dilemma.${e.id}.result.${c.id}.${band(o)}`;
                assert(S.translations[lang][key],`${lang} ${key}`);assert.equal(N.resultText(e,c,o),S.t(key));textChecks++;
            }
        }
        assert(N.title(e)&&!N.title(e).includes('undefined'));
    }
    for(const [id,story] of Object.entries(N.stories))for(const field of ['name','scene','choice','result','echo'])assert(story[field][lang],`${lang}/${id}/${field}`);
}
console.log(`PASS canonical catalogue 26 scenes / 79 choices; ${textChecks} localized scene, choice and result comparisons; five stories in four languages`);
context.settings.soupirLanguage='Français';
let branches=0;const actualRoll=N.roll;const actualRand=P.rand;const realSkill=P.skill;
P.rand=()=>.99;P.skill=()=>5;
for(const e of catalogue)for(const c of e.choices)for(const outcome of c.fixedOutcome?[c.fixedOutcome]:outcomes){
    const [r,event]=makeRun(e);
    N.roll=()=>({outcome,chance:65,roll:outcome==='exceptional'?1:outcome==='success'?40:outcome==='partial'?72:outcome==='failure'?88:100});
    r.pending=event;assert(P.resolve(c.id),`${e.key}/${c.id}/${outcome}`);
    const n=r.narrative362,log=n.logs.at(-1);
    assert.equal(log.outcome,outcome);assert.equal(log.choiceId,c.id);assert.equal(log.key,e.key);assert.equal(r.pending,null);
    assert(!log.message.includes('undefined')&&!log.message.includes('expedition.'));
    if(e.type==='dilemma')assert.equal(n.tension,c.tension?.[outcome]||0);
    if(e.type==='incident'||e.type==='dilemma')assert(log.message.startsWith(N.resultText(e,c,outcome)),`${e.key}/${c.id}/${outcome}`);
    if(e.type==='base'&&event.tileKey&&e.stage===1){const tile=r.tileByKey[event.tileKey];assert(tile.exhausted);assert.equal(r.objectiveLoot,({exceptional:3,success:2,partial:1,failure:0,disaster:0})[outcome]);}
    if(n.tribute){const t=n.tribute;assert.equal(t.total,t.held+t.delivered+t.freed+t.returned);assert.equal(r.phase,'return');assert.equal(r.delivered,t.delivered>0);}
    branches++;
}
N.roll=actualRoll;P.rand=actualRand;P.skill=realSkill;
console.log(`PASS ${branches} injected-outcome branch resolutions including every fixed outcome and all five bands for every skill choice`);
let seed=0;P.newSeed=()=>((++seed)*2654435761)>>>0;
const incidentKinds={mange_douce:'mangeDouce',ignifere:'igniferNest',crocheuse:'crocheuseTrap',verrier:'verrierGallery',insect_clash:'livingWar',legacy_ronde_alarm:'rondeAlarm',legacy_white_death:'mortBlancheVeil',legacy_drone:'bourdonShift',legacy_ash_storm:'ashStorm',legacy_burner_trace:'burnerTrace'};
const seenIncidents=new Set(),seenStories=new Set();let maps=0,storyTiles=0,normalVariants=0,legacyVariants=0;
for(const id of missions.slice(0,4))for(let d=0;d<4;d++)for(let i=0;i<100;i++){
    const r=P.start(id,d),truck=r.tileByKey[r.truckKey];maps++;
    assert.equal(r.tiles.length,r.mapTarget);assert(r.tiles.length>=25&&r.tiles.length<=45);assert.equal(truck.kind,'clearing');assert(!truck.story362&&!truck.legacy362);
    assert(r.tiles.some(t=>t!==truck&&targetKinds[id].includes(t.kind)),`missing objective site: ${id}`);
    const visited=new Set([truck.key]),queue=[truck];while(queue.length){const t=queue.shift();for(const [dq,dr] of P.DIRECTIONS){const k=`${t.q+dq},${t.r+dr}`;if(r.tileByKey[k]&&!visited.has(k)){visited.add(k);queue.push(r.tileByKey[k]);}}}assert.equal(visited.size,r.tiles.length);
    for(const t of r.tiles){
        if(t.story362){assert(!t.isResource&&t!==truck);assert.notEqual(W.CATEGORIES[t.kind].group,'threat');seenStories.add(t.story362);storyTiles++;}
        if(incidentKinds[t.kind]&&(t.kind.startsWith('legacy_')||t.legacy362)){seenIncidents.add(incidentKinds[t.kind]);legacyVariants++;if(t.kind.startsWith('legacy_'))assert(!t.isResource);}
        else if(incidentKinds[t.kind])normalVariants++;
    }
}
assert.equal(seenIncidents.size,10,JSON.stringify([...seenIncidents]));assert.equal(seenStories.size,5);assert(legacyVariants>0&&normalVariants>0);
console.log(`PASS ${maps} connected maps, objective sites preserved, all ten canonical incidents and all five stories generated (${storyTiles} story tiles); ${normalVariants} original and ${legacyVariants} restored creature/incident tiles`);
const pathTo=(r,destination)=>{
    const queue=[{q:r.position.q,r:r.position.r,path:[]}],seen=new Set([`${r.position.q},${r.position.r}`]);while(queue.length){const t=queue.shift();if(`${t.q},${t.r}`===destination)return t.path;for(const [dq,dr] of P.DIRECTIONS){const q=t.q+dq,rr=t.r+dr,k=`${q},${rr}`;if(r.tileByKey[k]&&!seen.has(k)){seen.add(k);queue.push({q,r:rr,path:[...t.path,[dq,dr]]});}}}throw Error(`no path ${destination}`);
};
function drain(r,policy=e=>e.choices.find(c=>P.available(c)&&c.effect==='safe')||e.choices.find(c=>P.available(c)&&c.id!=='deferSite')){
    let n=0;while(r.pending&&!r.ended){assert(n++<30,'infinite chain');const e=r.pending,c=policy(e);assert(c,JSON.stringify(e));assert(P.resolve(c.id));}
}
function walk(r,destination,policy){for(const dir of pathTo(r,destination)){assert(P.move(...dir),'move blocked');drain(r,policy);}}
P.skill=()=>5;N.roll=(_r,e,c)=>({outcome:c.fixedOutcome||'success',chance:95,roll:50});
// Actual movement (rather than fabricated encounter state): approach, postpone,
// revisit, collect once, exit, revisit again, and return to the truck.
for(const id of missions.slice(0,4)){
    const r=P.start(id,0);const candidates=r.tiles.filter(t=>t.key!==r.truckKey&&targetKinds[id].includes(t.kind)).sort((a,b)=>pathTo(r,a.key).length-pathTo(r,b.key).length);const t=candidates[0];assert(t);
    const route=pathTo(r,t.key);for(let i=0;i<route.length;i++){assert(P.move(...route[i]));if(i<route.length-1)drain(r);}
    assert.equal(r.pending?.type,'base');assert.equal(r.pending.stage,0);assert(P.resolve('deferSite'));assert(!t.exhausted&&!r.pending);assert.equal(r.narrative362.siteKey,null);
    const dir=P.DIRECTIONS.find(([dq,dr])=>r.tileByKey[`${t.q+dq},${t.r+dr}`]);assert(P.move(...dir));drain(r,e=>e.choices.find(c=>c.id==='deferSite')||e.choices.find(c=>c.effect==='safe')||e.choices[0]);assert(P.move(-dir[0],-dir[1]));assert.equal(r.pending?.stage,0);drain(r);
    assert.equal(r.narrative362.logs.filter(x=>x.type==='base').length,3);assert(t.exhausted);
    assert(P.move(...dir));drain(r);const loot=r.loot;assert(P.move(-dir[0],-dir[1]));assert(!r.pending);assert.equal(r.loot,loot);
    walk(r,r.truckKey);if(r.crew.some(c=>c.status==='injured'))P.unload();assert(P.endHex());drain(r);if(!r.ended)assert(P.endHex());assert(r.ended&&r.phase==='completed');
}
console.log('PASS four live hex mission chains, defer/revisit, one-time collection and return to truck');
// A real road path must include all three base scenes, both distinct old lore
// incidents, its own dilemma, a quiet scene and its choice-dependent follow-up.
const roadDilemmas=new Set(),roadIncidents=new Set();
for(const id of missions.slice(4)){
    const r=P.start(id,0);assert.equal(r.quota,3);assert.equal(r.outboundEvents,1);assert.equal(r.returnEvents,2);
    let loop=0;while(!r.ended){assert(loop++<30);if(r.pending)drain(r,e=>e.type==='story'?e.choices[0]:e.type==='dilemma'?e.choices.find(c=>c.fixedOutcome):e.choices.find(c=>c.effect==='safe')||e.choices[0]);else if(r.phase==='delivery')assert(P.deliver());else assert(P.nextRoad());}
    assert.equal(r.eventsSeen,r.quota);assert.equal(r.narrative362.logs.filter(x=>x.type==='base').length,3);assert.equal(r.narrative362.logs.filter(x=>x.type==='incident').length,2);
    const n=r.narrative362;assert(n.logs.some(x=>x.type==='story'));assert(n.logs.some(x=>x.type==='echo'));assert(n.logs.some(x=>x.type==='aftermath'));assert(n.logs.some(x=>x.type==='dilemma'));assert.equal(n.logs.find(x=>x.type==='story').actorId,n.logs.find(x=>x.type==='echo').actorId);
    roadDilemmas.add(n.logs.find(x=>x.type==='dilemma').id);for(const l of n.logs.filter(x=>x.type==='incident'))roadIncidents.add(l.id);
    if(id==='merchantCaravan')assert.equal(r.deliveredCargo,85);
    if(id==='supplyRun')assert.equal(r.deliveredCargo,75);
    if(id==='aidConvoy')assert.equal(r.narrative362.aid,'aidLeft');
    if(id==='burnerTribute')assert.equal(n.tribute.delivered,6);
}
assert.equal(roadDilemmas.size,4);
console.log('PASS four complete easy road journeys, all dilemmas, mandatory stages, two lore incidents, quiet continuation and choice-dependent return dialogue');
// Tribute: the moral outcome is not equated with material success.
for(const id of ['freeCaptives','turnBack','loosenBonds']){
    const r=P.start('burnerTribute',0);r.phase='delivery';assert(P.deliver());assert.equal(r.pending.id,'humanTribute');assert(P.resolve(id));
    const t=r.narrative362.tribute;assert.equal(t.total,t.held+t.delivered+t.freed+t.returned);
    if(id==='freeCaptives'){assert.equal(t.freed,6);assert(!r.delivered);}
    if(id==='turnBack'){assert.equal(t.returned,6);assert(!r.delivered);}
    if(id==='loosenBonds'){assert.equal(t.freed,2);assert.equal(t.delivered,4);assert.equal(r.deliveredCargo,67);}
}
console.log('PASS human tribute release, escape and refusal with conserved headcount and no false delivery');
// The unmodified generic incident logic still handles only undelivered cargo.
N.roll=actualRoll;P.skill=realSkill;
const stats=[];let total=0;
for(const difficulty of [0,1,2,3])for(const skilled of [false,true]){
    P.skill=()=>skilled?5:0;
    const counts={difficulty,skilled,runs:0,ended:0,returned:0,complete:0,partial:0,failed:0,disaster:0,dead:0,dilemmas:0,late:0};
    for(const id of missions.slice(4))for(let i=0;i<50;i++){
        const r=P.start(id,difficulty);let loop=0,delivered=null;
        while(!r.ended&&loop++<100){
            if(r.pending){const e=r.pending;const c=e.type==='dilemma'?(e.choices.find(x=>x.fixedOutcome)||e.choices[0]):e.type==='story'?e.choices[0]:e.choices.find(x=>P.available(x)&&['safe','repair'].includes(x.effect))||e.choices.find(x=>P.available(x));assert(c);assert(P.resolve(c.id));}
            else if(r.phase==='delivery')assert(P.deliver());else assert(P.nextRoad());
            if(r.delivered){if(delivered===null)delivered=r.deliveredCargo;assert.equal(r.deliveredCargo,delivered);assert.equal(r.cargo,delivered);}
            assert(r.vehicle>=0&&r.vehicle<=100&&r.cargo>=0&&r.cargo<=100);
        }
        assert(r.ended,'unresolved convoy');assert(r.eventsSeen<=r.quota);assert(r.narrative362.logs.filter(x=>x.type==='dilemma').length<=1);
        if(r.narrative362.tribute){const t=r.narrative362.tribute;assert.equal(t.total,t.held+t.delivered+t.freed+t.returned);}
        counts.runs++;counts.ended++;counts.returned+=r.phase==='completed';counts.complete+=r.outcome==='completed';counts.partial+=r.outcome==='partial';counts.failed+=r.outcome==='failed';counts.disaster+=r.outcome==='disaster';counts.dead+=P.humanToll(r).dead;counts.dilemmas+=r.narrative362.logs.some(x=>x.type==='dilemma');counts.late+=r.deliveryAt>r.deliveryDue||r.returnAt>r.returnDue;total++;
    }
    stats.push(counts);
}
console.log(`PASS ${total} complete simulated road state machines (actual seeded checks; outcomes not forced)`);console.log(JSON.stringify(stats,null,2));
// Explicit abort before departure, with no fabricated delivery or political decision.
P.skill=()=>5;N.roll=(_r,_e,c)=>({outcome:c.fixedOutcome||'success',chance:95,roll:50});
for(const id of missions.slice(4)){const r=P.start(id,0);assert(P.abort());let k=0;while(!r.ended&&k++<30){if(r.pending)drain(r);else assert(P.nextRoad());}assert(r.ended&&!r.delivered&&r.outcome==='failed');assert(!r.narrative362.logs.some(x=>x.type==='dilemma'));assert.equal(r.narrative362.tension,0);}
N.roll=actualRoll;P.skill=realSkill;
// Use real skill queries on an actual run and prove campaign state did not change.
const r=P.start('merchantCaravan',0);P.nextRoad();drain(r);assert(r.narrative362.logs.length>0);
assert.equal(JSON.stringify(State.variables),baseline,'TEST altered campaign state');assert.equal(JSON.stringify([Y.SCENES,Y.LORE_INCIDENTS,Y.CONVOY_DILEMMAS]),defs,'official definitions modified');
console.log('PASS abort paths, campaign state and official definition isolation');
