#!/usr/bin/env node
/** Auxiliary career-coverage probe for v0.2.118. Real career actions through V6 bot,
 * with periodic social observation and no social story generators (not V6 compliant).
 * Excludes survival; do not extrapolate cash to subsistence. */
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {PERSONALITIES,CAREER_BY_ID,WORLD_SEEDS,personalityDestination} from '../benchmark-standard-v3/profiles-v3.mjs';
import {createCareerBotV6} from '../benchmark-standard-v6/career-bot-v6.mjs';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {selectAuditLanguage} from '../qa-language.mjs';
import {narrativeBot} from '../benchmark-standard-v1/narrative-bot-v1.mjs';
import {createExplorateurFidele} from '../benchmark-standard-v1/explorateur-fidele-v1.mjs';
import {buyEssentials,useSupplies} from '../career-shift-safety.mjs';
const get=(name,def)=>{const i=process.argv.indexOf('--'+name);return i<0?def:process.argv[i+1]};
const world=get('world','A'),careerId=get('career','forgeron'),personalityId=get('personality','habitue');
const days=Number(get('days','100')),dev=get('development','work-and-study'),out=get('out',null),socialEvery=Number(get('social-every','0'));
if(!WORLD_SEEDS.includes(world)||!CAREER_BY_ID[careerId]||!['habitue','explorateur-fidele'].includes(personalityId)||!['work-only','work-and-study'].includes(dev)||days<1||days>300)throw Error('Invalid options');
const start=performance.now();
const {setup,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
context.document.body.appendChild=()=>{};selectAuditLanguage(setup,context,'fr');
State.variables=baseVariables(setup,{money:24,foodRations:2,waterFlasks:2,infirmaryAssessmentComplete:true,infirmaryStage:'finished',bastionStatus:'resident',rngState:{version:1,seed:`auditv3:${world}`,counters:{},persistent:{}},day:1,hour:8,minute:0,location:'centralSquare',locationId:4,bastionMapSeen:true,npcPopulation:[]});
State.passage='BastionCentralSquare';setup.NPC.ensurePopulation();
const freezeHooks=get('freeze-hooks','yes')==='yes';
// Only survival, rent and material restocking run in this controlled economy lane.
setup.WorldTimeHooks._hooks=setup.WorldTimeHooks.list().filter(h=>['survival','housingRent',...(careerId==='artiste'?['expeditionYard','burnerEconomy']:[])].includes(h.id));
const cacheNpc=get('npc-cache','no')==='yes';
if(cacheNpc){const real=setup.NPC.updateAllLocations.bind(setup.NPC);let lastDay=-1;setup.NPC.updateAllLocations=(...args)=>{const d=setup.WorldState.currentDay();if(d===lastDay)return;lastDay=d;return real(...args)};}

const career=CAREER_BY_ID[careerId],persona=PERSONALITIES[personalityId];
const bot=createCareerBotV6(setup,State,{career,development:dev});
// Experimental QA-only V7 preparation: reallocate exactly the LEGAL points
// already spent by the V4 professional background. No new skill points, XP,
// items, jobs, rank or reputation are granted. Honor skills used at grade zero.
function entryGradeSkills(career) {
  const [provider,type]=String(career.adapter||'').split(':');
  try {
    if(provider==='central')return (type==='market'?setup.CentralSquare.MARKET_GRADES:setup.CentralSquare.COURIER_GRADES)[0].skills;
    if(provider==='workshops')return setup.Workshops.careerData(type).grades[0].skills;
    if(provider==='myceliumWorks')return setup.MyceliumWorks.careerData(type).grades[0].skills;
    if(provider==='insectWorks')return setup.InsectWorks.CAREER_GRADES[0].skills;
    if(provider==='warehouses')return setup.Warehouses.careerData(type).grades[0].skills;
    if(provider==='communalRestaurant')return setup.CommunalRestaurant.careerData(type).grades[0].skills;
    if(provider==='infirmary')return setup.InfirmaryDistrict.careerData(type).grades[0].skills;
    if(provider==='entranceBarracks')return setup.EntranceBarracks.GRADES[0].skills;
    if(provider==='councilHouse')return setup.CouncilHouse.INSPECTOR_GRADES[1]?.skills||[];
  }catch(error){throw Error('Cannot inspect real entry-grade skills for '+career.id+': '+error);}
  return [];
}
function entryQualifiedAllocation(career) {
  const C=setup.CharacterCreation;
  const entry=[...new Set(entryGradeSkills(career).filter(Boolean))];
  if(career.kind!=='employment'||!entry.length)return {applied:false,entry,reason:'noStandardEntryGrade'};
  const ch=C.ensureCharacter(), before={...ch.skillAllocations};
  const points=Object.values(before).reduce((a,b)=>a+Number(b||0),0);
  for(const [id,n] of Object.entries(before))for(let i=0;i<Number(n);i++)
    if(!C.removeSkillPoint(id))throw Error('Cannot lawfully reallocate '+id);
  const allowedStartingSkills=new Set(C.data.skills.map(s=>s.id));
  const unavailableEntrySkills=entry.filter(id=>!allowedStartingSkills.has(id));
  const preferences=[...new Set([...entry,...(career.skills||[])])].filter(id=>allowedStartingSkills.has(id));
  // Round robin: first give the entry tasks a workable base, then preserve
  // future-career aptitudes with the remaining original allocation budget.
  for(let target=1;target<=5 && C.skillPointsRemaining()>0;target++){
    for(const id of preferences){
      if(C.skillPointsRemaining()<=0)break;
      if(C.skillValue(id)<target && C.skillValue(id)<C.skillCap(id) && !C.addSkillPoint(id))
        throw Error('Lawful starting allocation refused: '+id);
    }
  }
  if(C.skillPointsRemaining()>0)throw Error('Legal points left unallocated: '+C.skillPointsRemaining());
  if(Object.values(ch.skillAllocations).reduce((a,b)=>a+Number(b||0),0)!==points)throw Error('Starting points altered');
  return {applied:true,entry,unavailableEntrySkills,originalAllocation:before,newAllocation:{...ch.skillAllocations},
    entrySkillLevels:Object.fromEntries(entry.map(id=>[id,C.skillValue(id)]))};
}
const entryPreparation=entryQualifiedAllocation(career);
if(!setup.Housing.ensure().assigned)setup.Housing.assign('private');
setup.Housing.ensure().levels.bedding=Math.max(1,Number(setup.Housing.ensure().levels.bedding)||0);
const explorer=personalityId==='explorateur-fidele'?createExplorateurFidele({seed:`auditv3:${world}`}):null;
const social=socialEvery>0?narrativeBot(setup,State,context,{policy:persona.conversationPolicy,seed:world,includeYouth:true,onConversation:d=>explorer?.observe(d)}):null;
const checks=[],errors=[];let daysCompleted=0;
const countKind=(map,keys)=>Object.fromEntries(keys.map(k=>[k,Number(map?.[k]||0)]));
function snapshot(day){
 const s=bot.summary(),v=s.developmentV6||{},a=setup.Careers.active?.();
 return {day,tokens:Number(setup.Economy.tokens()),employment:setup.WorldState.employment(),grade:s.careerStateV5?.grade??a?.grade??null,shifts:s.careerStateV5?.shifts??a?.shifts??null,promotions:s.promotionsV5?.accepted??0,standing:s.careerStateV5?.standing??null,trust:s.careerStateV5?.trust??null,
  attempts:{...s.attempts},successes:{...s.successes},blocked:{...s.blocked},secondaryAttempts:{...s.historical?.attempts},secondarySuccesses:{...s.historical?.successes},secondaryBlocked:{...s.historical?.blocked},
  mafia:s.mafia||null,study:{books:v.booksBought||0,reads:v.readingSessions||0,trainings:v.trainingSessions||0,completed:v.studyCompleted||0,blocked:v.studyBlocked||{},skillUpWork:v.levelUpsByWork||{},skillUpStudy:v.levelUpsByStudy||{},observedSkills:v.observedSkills||{},missing:v.missingSkillsForNextGrade||{}},
  art:careerId==='artiste'?{created:setup.ArtCareer.state().created,sales:setup.ArtCareer.state().sales,revenue:setup.ArtCareer.state().totalRevenue,works:setup.ArtCareer.state().works?.length||0,workshopKnown:setup.LowerDistrict?.venueKnown?.('artistStudio')??null}:null,
  socialConversations:social?.summary()?.conversations??0,survival:{health:setup.PlayerState.health(),hunger:setup.PlayerState.hunger(),thirst:setup.PlayerState.thirst(),fatigue:setup.PlayerState.fatigue(),housing:setup.Housing.ensure().assigned,alive:!setup.Survival.ensure().dead&&!setup.Survival.ensure().expelled,food:setup.Economy.supply('foodRations'),water:setup.Economy.supply('waterFlasks')}};
}
for(let day=1;day<=days;day++){
 try{
  setup.WorldState.setClock(day,Number(get('start-hour','0'))||[8,12,16,19][(day-1)%4],0);
  const decision=personalityDestination(personalityId,day,explorer);
  setup.WorldState.setLocationId(decision.destination);
  State.passage=setup.World.location(decision.destination)?.passage||'BastionCentralSquare';
  // Daily survival purchases are genuine market actions; nothing is granted.
  useSupplies(setup); buyEssentials(setup); useSupplies(setup);
  if(social && ((day-1)%socialEvery===0)){
   setup.NPC.updateAllLocations();
   const met=social.visit(persona.maxConversations,{preferPersonIds:decision.targetId?[decision.targetId]:[]});
   if(explorer)explorer.afterVisit(decision,met);
  }
  const fit=setup.PlayerState.health()>65 && setup.PlayerState.fatigue()<42;
  if(!setup.Survival.ensure().dead && !setup.Survival.ensure().expelled){
    if(fit)bot.step(day);
    else{setup.WorldState.setLocationId(10);State.passage='BastionHome'; setup.Housing.rest(4);}
  }
  useSupplies(setup);
  // Advance real clock through evening, genuine sleep, and next morning.
  const cc=setup.WorldState.clock(),time=cc.hour*60+cc.minute;
  if(time<21*60)setup.GameTime.advance(21*60-time);
  setup.WorldState.setLocationId(10);State.passage='BastionHome';
  setup.Housing.rest(8);useSupplies(setup);
  if(setup.PlayerState.fatigue()>40 && !setup.Survival.ensure().dead)setup.Housing.rest(2);
  const clock=setup.WorldState.clock(),now=clock.hour*60+clock.minute;
  if(now<8*60)setup.GameTime.advance(8*60-now);
  useSupplies(setup);daysCompleted++;
  if(get('daily','no')==='yes'||[10,30,60,100].includes(day)||day===days)checks.push(snapshot(day));
  if(setup.Survival.ensure().dead || setup.Survival.ensure().expelled)break;
 }catch(e){errors.push({day,error:String(e.stack||e).slice(0,1400)});break;}
}
const finalSurvival={...setup.Survival.ensure(),housingAssigned:setup.Housing.ensure().assigned,health:setup.PlayerState.health(),hunger:setup.PlayerState.hunger(),thirst:setup.PlayerState.thirst(),fatigue:setup.PlayerState.fatigue(),tokens:setup.Economy.tokens()};
const result={protocol:'auxiliary-survival-entry-qualified-v118 (partial world events, real meals/rent/sleep)',entryPreparation,finalSurvival,gameVersion:setup.GAME_VERSION,world,career:careerId,personality:personalityId,development:dev,daysRequested:days,daysCompleted,elapsedMs:Math.round(performance.now()-start),socialEvery,freezeHooks,errors,checkpoints:checks,final:bot.summary()};
if(out)fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');else console.log(JSON.stringify(result,null,2));
process.exit(errors.length?2:0);
