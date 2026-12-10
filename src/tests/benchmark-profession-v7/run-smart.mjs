#!/usr/bin/env node
/* Economic/career benchmark v7. ONE professional build per role, no narrative
 * personality axis. Actions use game APIs, all care bought or performed in-game.
 * No forced survival, health, XP, rank, item or money resets during gameplay. */
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {CAREER_BY_ID,WORLD_SEEDS} from '../benchmark-standard-v3/profiles-v3.mjs';
import {createProfessionalBotV7} from './professional-bot-v7.mjs';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {selectAuditLanguage} from '../qa-language-052.mjs';
import {useSupplies} from '../career-shift-safety.mjs';
const arg=(id,fallback)=>{const i=process.argv.indexOf('--'+id);return i<0?fallback:process.argv[i+1];};
const world=arg('world','A'),careerId=arg('career','forgeron'),days=Number(arg('days','30')),
 out=arg('out',null),mode=arg('mode','economy'),housing=arg('housing','private');
if(!WORLD_SEEDS.includes(world)||!CAREER_BY_ID[careerId]||days<1||days>100||!['economy','progression'].includes(mode)||!['private','shared'].includes(housing))throw Error('Invalid parameters');
const started=performance.now(),errors=[],checkpoints=[],daily=[];
const {setup:S,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
context.document.body.appendChild=()=>{};selectAuditLanguage(S,context,'fr');
State.variables=baseVariables(S,{money:24,foodRations:2,waterFlasks:2,infirmaryAssessmentComplete:true,infirmaryStage:'finished',
 bastionStatus:'resident',rngState:{version:1,seed:`audit7:${world}`,counters:{},persistent:{}},day:1,hour:8,minute:0,
 location:'centralSquare',locationId:4,bastionMapSeen:true,npcPopulation:[]});
State.passage='BastionCentralSquare';S.NPC.ensurePopulation();
// Expensive schedule recomputation is unnecessary more than once per in-game
// hour. The cache key is a time observation, never a route or hidden NPC hint.
const updateNPC=S.NPC.updateAllLocations.bind(S.NPC);let lastNpcHour='';
S.NPC.updateAllLocations=(...args)=>{const c=S.WorldState.clock();const key=`${S.WorldState.currentDay()}:${c.hour}`;
 if(key===lastNpcHour)return;lastNpcHour=key;return updateNPC(...args);};
const career=CAREER_BY_ID[careerId];
// In economy mode hooks remain active; diagnostic progression removes only world
// narrative hooks (not survival/housing), never grants supplies or heals anyone.
const allHooks=S.WorldTimeHooks.list();
if(mode==='progression')S.WorldTimeHooks._hooks=allHooks.filter(h=>['survival','housingRent','expeditionYard','burnerEconomy'].includes(h.id));
const bot=createProfessionalBotV7(S,State,career);
// Legal point redistribution: same player-creation budget, emphasize the
// actual grade-zero skills instead of the occupation's aspirational grade 3.
function entryGradeSkills(){const [p,type]=career.adapter.split(':');try{
 if(p==='central')return (type==='market'?S.CentralSquare.MARKET_GRADES:S.CentralSquare.COURIER_GRADES)[0]?.skills||[];
 if(p==='workshops')return S.Workshops.careerData(type).grades[0]?.skills||[];
 if(p==='myceliumWorks')return S.MyceliumWorks.careerData(type).grades[0]?.skills||[];
 if(p==='insectWorks')return S.InsectWorks.CAREER_GRADES[0]?.skills||[];
 if(p==='warehouses')return S.Warehouses.careerData(type).grades[0]?.skills||[];
 if(p==='communalRestaurant')return S.CommunalRestaurant.careerData(type).grades[0]?.skills||[];
 if(p==='infirmary')return S.InfirmaryDistrict.careerData(type).grades[0]?.skills||[];
 if(p==='entranceBarracks')return S.EntranceBarracks.GRADES[0]?.skills||[];
 if(p==='councilHouse')return S.CouncilHouse.INSPECTOR_GRADES[1]?.skills||[];
 }catch(error){errors.push('entrySkills: '+String(error));}return [];}
const initial=S.CharacterCreation.ensureCharacter(),entry=entryGradeSkills(),spend={...initial.skillAllocations};
if(career.kind==='employment'&&entry.length){
  const C=S.CharacterCreation,available=new Set(C.data.skills.map(s=>s.id));
  for(const [id,n] of Object.entries(spend))for(let i=0;i<n;i++)if(!C.removeSkillPoint(id))errors.push('removePoint '+id);
  const prefer=[...new Set([...entry,...(career.skills||[])])].filter(id=>available.has(id));
  for(let target=1;target<=5&&C.skillPointsRemaining()>0;target++)for(const id of prefer){
    if(!C.skillPointsRemaining())break;
    if(C.skillValue(id)<target&&C.skillValue(id)<C.skillCap(id))C.addSkillPoint(id);
  }
}
const legalStart={career:career.id,age:S.CharacterCreation.ensureCharacter().age,
 occupation:S.CharacterCreation.ensureCharacter().occupation,background:S.CharacterCreation.ensureCharacter().background,
 skills:Object.fromEntries([...new Set([...entry,...(career.skills||[])])].map(id=>[id,S.CharacterCreation.skillValue(id)])),
 pointsRemaining:S.CharacterCreation.skillPointsRemaining(),allocations:{...S.CharacterCreation.ensureCharacter().skillAllocations}};
if(!S.Housing.ensure().assigned)S.Housing.assign(housing);
let deaths=0,riskyWork=0,spentFood=0,spentWater=0,spentHousing=0,daysActed=0;
let provisionsBought=0,provisionsCredit=0,medicalDebtPaid=0;
function prudentMarket(){
  // Carry only 1-2 days of provisions. The former bulk-shopping policy
  // spent nearly all startup capital before the first wage/medical invoice.
  const C=S.CentralSquare;S.World.arrive(C.LOCATION_ID);
  if(typeof C.prepareVisit==='function')C.prepareVisit();
  if(!C.marketIsOpen())return;
  const medical=S.Survival.medicalDebt?.();
  const dueSoon=medical?.amount>0&&medical.deadlineMinute-S.WorldState.absoluteMinute()<3*1440;
  const reserve=dueSoon?Math.min(medical.amount,10):0;
  const needs=[['waterFlask','waterFlasks',2,S.PlayerState.thirst()],['foodRation','foodRations',2,S.PlayerState.hunger()]];
  for(const [id,res,target,need] of needs){
    const price=C.dailyPrice(id);
    let i=0;
    while(i++<2&&S.Economy.supply(res)<target&&S.Inventory.canAdd(1)){
      if(S.Economy.tokens()>=price && (S.Economy.tokens()>=price+reserve || need>=65 || S.Economy.supply(res)===0)){
        if(C.buyItem(id)){provisionsBought++;continue;}
      }
      if(S.Economy.supply(res)===0 && C.canBuyItemOnCredit(id)&&C.buyItemOnCredit(id)){provisionsCredit++;continue;}
      break;
    }
  }
}
function prudentDebt(){
  const d=S.Survival.medicalDebt?.();
  if(!d?.amount||S.Economy.tokens()<1)return;
  const until=d.deadlineMinute-S.WorldState.absoluteMinute();
  if(until<3*1440){
    S.World.arrive(3);
    const paid=S.Survival.payMedicalDebt(Math.min(d.amount,Math.max(0,S.Economy.tokens()-2)));
    medicalDebtPaid+=Number(paid)||0;
  }
}
const workMeter=()=>{const s=bot.summary();return s.base?.careerStateV5||s.inspector||null;};
function sample(day){
 const b=bot.summary(),c=workMeter(),health=S.PlayerState.health(),sat=S.Survival.ensure();
 return {day,tokens:S.Economy.tokens(),health,hunger:S.PlayerState.hunger(),thirst:S.PlayerState.thirst(),fatigue:S.PlayerState.fatigue(),
   dead:!!sat.dead,expelled:!!sat.expelled,housing:!!S.Housing.ensure().assigned,arrears:S.Housing.ensure().billing?.arrears||0,
   debt:S.Housing.evictionDebt(),medicalDebt:S.Survival.medicalDebt?.().amount||0,rescues:sat.rescuesUsed||0,food:S.Economy.supply('foodRations'),water:S.Economy.supply('waterFlasks'),
   employed:S.WorldState.employment(),grade:c?.grade??null,services:c?.shifts??null,standing:c?.standing??null,
   trust:c?.trust??null,results:b.ok,blocked:b.blocked,careerAttempt:b.base?.attempts||{},
   promotions:b.base?.promotionsV5?.accepted||0,study:b.base?.developmentV6?{
    books:b.base.developmentV6.booksBought,read:b.base.developmentV6.readingSessions,
    training:b.base.developmentV6.trainingSessions,missing:b.base.developmentV6.missingSkillsForNextGrade}:null,
   art:b.artist||null,inspector:b.inspector||null};
}
const startSample=sample(0);
for(let logical=1;logical<=days;logical++){
 try{
  const before=S.WorldState.currentDay(),clock=S.WorldState.clock();
  if(before<logical)S.GameTime.advance((logical-before)*1440);
  const actualDay=S.WorldState.currentDay();
  if(actualDay>logical){daily.push({day:logical,skipped:'travel-or-long-action'});continue;}
  S.WorldState.setLocationId(4);State.passage='BastionCentralSquare';
  useSupplies(S);
  prudentDebt();prudentMarket();
  useSupplies(S);
  prudentDebt();
  const unfit=S.PlayerState.health()<32||S.PlayerState.fatigue()>63||S.PlayerState.hunger()>75||S.PlayerState.thirst()>75;
  if(unfit){S.WorldState.setLocationId(10);State.passage='BastionHome';S.Housing.rest(4);}
  else{bot.step(actualDay);daysActed++;}
  useSupplies(S);
  prudentDebt();
  // Advance to a normal evening, sleep in a real available bed, then reach
  // tomorrow's morning using GameTime (the only clock engine running hooks).
  const absolute=S.WorldState.absoluteMinute(),evening=(actualDay-1)*1440+21*60;
  if(absolute<evening)S.GameTime.advance(evening-absolute);
  S.WorldState.setLocationId(10);State.passage='BastionHome';
  if(S.Housing.ensure().assigned)S.Housing.rest(8);
  else if(S.GameTime)S.GameTime.advance(8*60);
  useSupplies(S);
  const d=S.WorldState.currentDay(),nextMorning=(d-1)*1440+8*60;
  if(S.WorldState.absoluteMinute()<nextMorning)S.GameTime.advance(nextMorning-S.WorldState.absoluteMinute());
  useSupplies(S);
  const s=sample(actualDay);daily.push(s);
  if([10,30,60,100].includes(logical)||logical===days)checkpoints.push(s);
  if(s.dead||s.expelled){deaths++;break;}
 }catch(e){errors.push({day:logical,message:String(e.stack||e).slice(0,1300)});break;}
}
const result={protocol:'professional-v7',verifiedSurvival:false,scope:'economic exploratory with normal day hooks, legal supply purchases, in-game work and training',
 gameVersion:S.GAME_VERSION,world,housing,housingRent:S.Housing.OFFICIAL_WEEKLY_RENT[housing],career:career.id,careerKind:career.kind,daysRequested:days,daysPlayed:daily.length,
 activeDays:daysActed,elapsedMs:Math.round(performance.now()-started),mode,
 legalStart,startSample,checkpoints,daily,errors,profession:bot.summary(),provisionsBought,provisionsCredit,medicalDebtPaid,worldHooks:allHooks.map(h=>h.id)};
if(out){fs.mkdirSync(new URL('.',`file://${out}`).pathname,{recursive:true});fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');}
else console.log(JSON.stringify(result,null,2));
process.exitCode=errors.length?2:0;
