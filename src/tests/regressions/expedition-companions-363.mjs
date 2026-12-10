#!/usr/bin/env node
import assert from 'node:assert/strict';
import {createBundle,loadAndValidateManifest} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
const {setup:S,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
const P=S.ExpeditionTest349,N=P.narrative362,C=P.companions363;
const clone=x=>JSON.parse(JSON.stringify(x));
P.render=()=>{}; P.skill=()=>5; P.newSeed=()=>424242;
const langs=['Français','English','Español','Magyar'];
const event=id=>({...N.catalogue().find(e=>e.id===id)});
const traits=(empathy,courage,suspicion,discipline,aggression,sociability=70)=>({empathy,courage,suspicion,discipline,aggression,sociability,honesty:60,ambition:50,jealousy:20});
const member=(id,personality,overrides={})=>({id,firstName:id,lastName:'Test',age:33,alive:true,isMinor:false,occupation:'guard',personality,traits:[],socialLinks:[],playerRelation:{trust:35,affinity:10,respect:5},...overrides});
const p1=member('A',traits(98,95,5,30,65),{socialLinks:[{targetId:'B',roles:['friend'],affinity:75,trust:72,respect:50},{targetId:'Minor',roles:['parent'],affinity:95,trust:95},{targetId:'C',roles:['lover'],secret:true,affinity:95}],lifeHistory:{facts:[{tag:'receivedCare',targetId:'HiddenVictim',eventId:'hidden-1'}]}});
const p2=member('B',traits(5,5,97,99,15,28),{socialLinks:[{targetId:'A',roles:['friend'],affinity:75,trust:72}],lifeHistory:{facts:[{tag:'injuredAtWork'}]}});
const p3=member('C',traits(10,55,80,40,90),{lifeHistory:{facts:[{tag:'inDebtTo'}]},playerRelation:{trust:0,affinity:0,respect:0}});
const p4=member('D',traits(70,80,15,25,55),{socialLinks:[{targetId:'E',roles:['rival'],affinity:-65,resentment:75}]});
const p5=member('E',traits(40,25,88,85,40),{socialLinks:[{targetId:'D',roles:['rival'],affinity:-65,resentment:75}]});
const pop=[p1,p2,p3,p4,p5,member('Minor',traits(50,50,50,50,50),{age:12,isMinor:true}),member('Dead',traits(50,50,50,50,50),{alive:false}),member('Away',traits(50,50,50,50,50),{state:{departedFromBastion:true}}),member('Unavailable',traits(50,50,50,50,50),{state:{storyUnavailableUntilDay:99}})];
State.variables=baseVariables(S,{day:4,npcPopulation:clone(pop)});
const baseline=JSON.stringify(State.variables),defs=JSON.stringify(N.catalogue());
const get=(r,id)=>r.crew.find(c=>c.profile363?.sourceId===id);
let r=P.start('burnerTribute',0);
assert.equal(r.companions363.real,5);assert.equal(new Set(r.crew.slice(1).map(c=>c.profile363.sourceId)).size,5);
assert.deepEqual(r.crew.slice(1).map(c=>c.profile363.sourceId).sort().join(','),'A,B,C,D,E');
for(const c of r.crew.slice(1)){
 const p=pop.find(x=>x.id===c.profile363.sourceId);for(const axis of Object.keys(c.profile363.politics))assert.equal(c.profile363.politics[axis],S.CouncilHouse.politicalPreference(p,axis));
 assert.equal(c.profile363.relation.trust,p.playerRelation.trust);assert.equal(c.name,`${p.firstName} ${p.lastName}`);
}
assert(!get(r,'A').profile363.links.some(l=>l.targetId==='C'));assert(!JSON.stringify(get(r,'A').profile363.facts).includes('HiddenVictim'));
assert.equal(JSON.stringify(State.variables),baseline);
console.log('PASS exact five adult resident snapshots, existing political axes and player bonds, exclusions, secret-link/target sanitization, no state writes');
// Distinct personalities and politics, same scene. A resists, B obeys. Only these two are present for a deterministic exchange.
const a=get(r,'A'),b=get(r,'B');for(const c of r.crew.slice(1))if(c!==a&&c!==b)c.status='waiting';
let e=event('humanTribute');r.pending=e;r.phase='delivery';
assert.equal(C.stance(a,e)[0],'resist');assert.equal(C.stance(b,e)[0],'obey');
const d=C.preview(r,e);assert(d.conflict);assert(d.lines.some(l=>l.key==='friendDisagree'));assert(d.lines.some(l=>l.key.startsWith('tributeResist')));assert(d.lines.some(l=>l.key.startsWith('tributeObey')));
assert(d.lines.some(l=>l.speakerId===a.id&&l.key==='helpPast')||d.primary.c===b);
const rng=r.seed,hrs=r.hours,stress=r.stress,initial=d.primary.c.profile363.relation.trust;
assert(C.talk(r,e,'listen'));assert.equal(d.primary.c.profile363.relation.trust,initial+3);assert(!C.talk(r,e,'listen'));assert(!C.talk(r,e,'silence'));assert.equal(r.seed,rng);assert.equal(r.hours,hrs);assert.equal(r.stress,stress);
let localChecks=0;
for(const lang of langs){context.settings.soupirLanguage=lang;assert.equal(C.preview(r,e),d);for(const [key,values] of Object.entries(C.copy)){const value=C.say(key,{name:'A',other:'B'});assert(value&&value===values[P.locale()].replaceAll('{name}','A').replaceAll('{other}','B'));assert(!/\{\w+\}/.test(value));localChecks++;}for(const l of [...d.lines,...d.talkLines])assert(!/undefined|\{\w+\}/.test(C.lineText(r,l)));}
assert.equal(r.seed,rng);assert.equal(JSON.stringify(State.variables),baseline);
const chosen=d.primary.preference==='resist'?'deliver':'freeCaptives';const priorTrust=d.primary.c.profile363.relation.trust;
const actualRoll=N.roll;N.roll=(_r,_e,c)=>({outcome:c.fixedOutcome||'success',chance:95,roll:30});
assert(P.resolve(chosen));assert.equal(d.primary.c.profile363.relation.trust,priorTrust-3);assert(!C.talk(r,e,'listen'));assert.equal(r.narrative362.logs.at(-1).choiceId,chosen);
assert(r.companions363.pairs.get([a.id,b.id].sort((x,y)=>x-y).join(':'))<0);
C.returnEcho(r);assert(r.companions363.records.some(rec=>rec.kind==='return'&&rec.lines.some(l=>l.speakerId===d.primary.c.id&&l.key==='echoReconcile')));
const recCount=r.companions363.records.length;C.returnEcho(r);assert.equal(r.companions363.records.length,recCount);
console.log(`PASS opposite opinions, friend disagreement, real choice and local trust, one-time optional listening, later reconciliation; ${localChecks} localized line checks and unchanged gameplay RNG`);
// Mediation modifies both companion links and does not invent hidden links in campaign state.
r=P.start('burnerTribute',0);const aa=get(r,'A'),bb=get(r,'B');for(const c of r.crew.slice(1))if(c!==aa&&c!==bb)c.status='waiting';e=event('humanTribute');r.pending=e;r.phase='delivery';const dd=C.preview(r,e);assert(dd.conflict);const link=aa.profile363.links.find(l=>l.targetId==='B'),oldAffinity=link.affinity;assert(C.talk(r,e,'mediate'));assert.equal(link.affinity,oldAffinity+2);assert(P.resolve('deliver'));assert.equal(link.affinity,oldAffinity+2);assert.equal(r.companions363.pairs.get([aa.id,bb.id].sort((x,y)=>x-y).join(':')),2);
// Return echoes exclude dead or left-behind actors.
for(const c of r.crew.slice(1))c.status='waiting';const prior=r.companions363.records.length;C.returnEcho(r);assert.equal(r.companions363.records.length,prior);
console.log('PASS conflict mediation changes simulated peer links; absent companions do not speak on return');
// The biography is contextual, not a raw dossier. A parent has children at home; an undisclosed low-trust debt is not repeated.
r=P.start('supplyRun',0);e=event('escapedWounded');e.actorId=get(r,'A').id;r.pending=e;assert(C.preview(r,e).lines.some(l=>l.key==='helpPast'));
e=event('rondeAlarm');e.actorId=get(r,'A').id;r.pending=e;assert(C.preview(r,e).lines.some(l=>l.key==='injuredPast'));assert(P.resolve(e.choices[0].id));
e=event('rondeAlarm');e.actorId=get(r,'A').id;r.pending=e;assert(!C.preview(r,e).lines.some(l=>l.key==='injuredPast'));
e=event('burnerCheckpoint');e.actorId=get(r,'C').id;r.pending=e;assert(!C.preview(r,e).lines.some(l=>l.key==='debtPast'));
e=event('burnerRequisition');e.actorId=get(r,'A').id;r.pending=e;assert(C.preview(r,e).lines.some(l=>l.key==='child'));
console.log('PASS context-sensitive biographies, parent-role direction, privacy threshold, repeated-memory suppression');
// Force a genuine injury through the old resolver, then abandon and recover that companion with real hex actions.
r=P.start('salvageSweep',0);const c1=get(r,'A'),c2=get(r,'B');r.crew.slice(1).filter(c=>c!==c1&&c!==c2).forEach(c=>c.status='safe');
const hitIndex=r.crew.slice(1).filter(c=>c.status==='fit').indexOf(c1);const originalRand=P.rand;let draw=0;P.rand=()=>[0,0,hitIndex===0?.25:.75,.99,.99][draw++]??.99;
N.roll=()=>({outcome:'disaster',chance:5,roll:100});e=event('ashStorm');r.pending=e;assert(P.resolve(e.choices[0].id));P.rand=originalRand;N.roll=actualRoll;
// Exact victim for the injury test is selected by the real RNG index; both A and B have a mutual friend link.
const injured=r.crew.slice(1).find(c=>c.status==='injured');assert(injured);assert(r.companions363.records.some(rec=>rec.kind==='crew'&&rec.lines.some(l=>l.otherId===injured.id&&l.key==='hurtFriend')));
assert(P.leave(injured.id));assert(r.companions363.records.at(-1).lines.some(l=>l.key==='leaveFriend'));assert(P.pickup(injured.id));assert(r.companions363.records.at(-1).lines.some(l=>l.key==='rescue'));assert(P.unload());assert.equal(injured.status,'safe');
assert.equal(JSON.stringify(State.variables),baseline);assert.equal(JSON.stringify(N.catalogue()),defs);
console.log('PASS actual injury, bonded reaction, abandonment, rescue and unloading; campaign and definitions byte-identical');
// Fresh TEST without population: five different fictional personalities, no initialization of persistent population.
State.variables=baseVariables(S);const fresh=JSON.stringify(State.variables);r=P.start('huntingParty',3);assert.equal(r.companions363.real,0);assert(r.crew.slice(1).every(c=>c.profile363.fictional));assert.equal(new Set(r.crew.slice(1).map(c=>c.name)).size,5);assert.equal(JSON.stringify(State.variables),fresh);
assert(C.storyActor(r,'song')&&C.storyActor(r,'boot'));assert(!r.crew.some(c=>c.profile363?.sourceId==='Minor'));
console.log('PASS independent fallback crew; no mutation or population creation');
// A marginal preference changes with a real biographical fact, not an archetype label.
const marginal=get(P.start('aidConvoy',0),'lab-0');
const profile=marginal.profile363;profile.dimensions.compassion=48;profile.politics.borders=0;profile.politics.resources=0;profile.family=[];profile.facts=[];
assert.equal(C.stance(marginal,event('escapedWounded'))[0],'duty');profile.facts.push('receivedCare');assert.equal(C.stance(marginal,event('escapedWounded'))[0],'aid');
console.log('PASS biography changes a marginal preference independently of personality and politics');
// Compare complete convoy state machines with and without optional conversations.
// Same seed and actual rolls, identical mechanical choices. No result or RNG manipulation.
let comparisons=0;
function route(id,d,seed,talk){P.newSeed=()=>seed;const r=P.start(id,d);let guard=0;while(!r.ended&&guard++<80){if(r.pending){const e=r.pending;if(talk){const v=C.preview(r,e);if(v?.lines.some(l=>l.speakerId===v.primary.c.id))C.talk(r,e,v.conflict?'mediate':'listen');}const c=e.choices.find(c=>P.available(c)&&c.id!=='deferSite'&&c.effect==='safe')||e.choices.find(c=>P.available(c)&&c.id!=='deferSite');assert(c);assert(P.resolve(c.id));}else if(r.phase==='delivery')assert(P.deliver());else assert(P.nextRoad());}assert(r.ended);return JSON.stringify({seed:r.seed,phase:r.phase,outcome:r.outcome,hours:r.hours,stress:r.stress,eventsSeen:r.eventsSeen,cargo:r.cargo,vehicle:r.vehicle,delivered:r.delivered,deliveredCargo:r.deliveredCargo,crew:r.crew.map(c=>c.status),tension:r.narrative362.tension,tribute:r.narrative362.tribute,aid:r.narrative362.aid,logs:r.narrative362.logs.filter(l=>['incident','base','dilemma'].includes(l.type)).map(l=>({id:l.id,choice:l.choiceId,outcome:l.outcome,roll:l.roll}))});}
for(const id of ['merchantCaravan','supplyRun','aidConvoy','burnerTribute'])for(let d=0;d<4;d++)for(let i=1;i<=5;i++){const seed=(i*2654435761)>>>0;assert.equal(route(id,d,seed,false),route(id,d,seed,true));comparisons++;}
assert.equal(JSON.stringify(State.variables),fresh);
console.log(`PASS ${comparisons} paired seeded convoys: optional discussions change no mechanical result or RNG; exact campaign isolation`);
