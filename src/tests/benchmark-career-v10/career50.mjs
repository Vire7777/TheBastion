#!/usr/bin/env node
/* SOUPIR v0.3.93 - generic 50-day career bot. Not a human playtest.
   Same rules as the reference bots (forge, kitchen, care, guard): real engine,
   no clock jumps, no injected wages, skills or relationships. The character
   is built for the career, gets hired by the district's real path, keeps
   alive, pays its bills, takes small jobs, talks with colleagues and studies
   the skills the next promotion asks for.
   Usage: node career50.mjs --career pharmacien --seed pharmacien-v11-A --days 50 --out r.json */
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {selectAuditLanguage} from '../qa-language.mjs';
import {createLife} from './life.mjs';
import {careerAdapters,requiredSkills} from './careers.mjs';
import {specialAdapters} from './specials.mjs';
const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1];};
const careerId=arg('career','pharmacien'),days=Number(arg('days','50')),seed=arg('seed',careerId+'-v11-A'),out=arg('out',careerId+'-result.json');
if(!Number.isInteger(days)||days<1||days>100)throw Error('Days must be 1..100');
const started=performance.now();
const {setup:S,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
// The test DOM has no SVG namespace support; the expedition map draws SVG.
if(context.document&&!context.document.createElementNS)context.document.createElementNS=(ns,tag)=>context.document.createElement(tag);
// The robot never looks at the expedition screen: skip its drawing.
if(S.ExpeditionLab){S.ExpeditionLab.render=()=>{};S.ExpeditionLab.renderRoad=()=>{};}
const ADAPTERS={...careerAdapters(S),...specialAdapters(S)};const A=ADAPTERS[careerId];if(!A)throw Error('Unknown career '+careerId+'. Known: '+Object.keys(ADAPTERS).join(', '));
const C=S.CharacterCreation,L=S.Learning,H=S.Housing,R=S.CommunalRestaurant,M=S.CentralSquare,P=S.PlayerState,N=S.NPC;
const report={protocol:'career-v11-generic-50',career:careerId,careerKey:A.key,gameVersion:S.GAME_VERSION,daysRequested:days,seed,days:[],actions:[],shifts:[],promotions:[],promotionChecks:[],hiring:[],conversations:[],books:[],mentorLessons:[],trainingSessions:[],meals:[],events:[],warnings:[],blocks:{},errors:[],scope:'Real core engine, simulated DOM and timers, post-medical entry fixture. Not a physical browser or human playtest.'};
const clean=x=>String(x??'').replace(/\s+/g,' ').trim(),clone=x=>JSON.parse(JSON.stringify(x));
const clock=()=>S.WorldState.clock(),now=()=>S.WorldState.absoluteMinute(),min=()=>S.WorldState.minuteOfDay(),alive=()=>!S.GameTime.terminalState();
const career=()=>A.career(),employed=()=>Number(career().grade)>=0;
const grades=()=>A.grades();
// Skills the career asks for, from the first post to the last.
const careerSkills=[...new Set(grades().flatMap(g=>g.skills||[]))];
const focus=[...new Set([...careerSkills,'learning','endurance','composure','observation','persuasion','commerce'])];
const levels=()=>Object.fromEntries(focus.map(k=>[k,{level:C.skillValue(k),xp:Math.round(L.experience(k)*100)/100,cap:C.skillCap(k)}]));
const rel=p=>p?clone(p.playerRelation||{}):null,name=p=>p?N.displayName(p):null;
let paymentScope='initialization';
function basic(){return {clock:clock(),minute:now(),tokens:S.Economy.tokens(),health:P.health(),hunger:P.hunger(),thirst:P.thirst(),fatigue:P.fatigue()};}
function snapshot(){const c=career(),h=H.ensure(),s=S.Survival.ensure({skipRecovery:true}),sup=employed()?A.supervisor():null;return {...basic(),place:State.passage,food:S.Economy.supply('foodRations'),water:S.Economy.supply('waterFlasks'),stress:P.stress(),injuries:S.Survival.activeInjuries().map(x=>({type:x.type,severity:x.severity})),rescues:s.rescuesUsed,medicalDebt:S.Survival.medicalDebt().amount,lastCollapseReason:s.lastCollapseReason||null,housingLevels:clone(h.levels),housing:h.assigned?h.type:'none',rent:h.billing?.rate,arrears:h.billing?.arrears||0,employment:S.WorldState.employment(),grade:c.grade,shifts:c.shifts??c.routes??0,standing:c.standing,supervisor:name(sup),supervisorRelation:rel(sup),skills:levels(),knownMentors:focus.filter(k=>S.Mentors.isDiscovered(k)),books:L.ownedBookIds().map(id=>({id,skill:L.BOOKS[id].skill,minutes:L.bookProgress(id).minutesRead,complete:L.bookProgress(id).complete})),terminal:S.GameTime.terminalState()};}
function block(k,detail=''){report.blocks[k]=(report.blocks[k]||0)+1;report.actions.push({clock:clock(),action:'block:'+k,detail});}
// DOM bridge for actual modal callbacks; browser saves, CSS and click timing excluded.
let overlay=null;const queue=[],cancelled=new Set();let timerId=0,stopped=null,processing=false;
let uiMs=1800000000000;
context.Date=class extends Date { constructor(...a){super(...(a.length?a:[uiMs]));} static now(){return uiMs;} };
const deliberateClick=b=>{uiMs+=2000;const old=overlay;b.click();return old!==overlay||b.disabled;};
context.setTimeout=(fn,_delay,...args)=>{queue.push({id:++timerId,fn,args});return timerId;};context.clearTimeout=id=>cancelled.add(id);context.setInterval=()=>0;context.clearInterval=()=>{};
function all(root){return root?[root,...(root.children||[]).flatMap(all)]:[];}
function match(n,selector){const s=selector.trim();return s==='button'?n.tagName==='BUTTON':s==='button:not([disabled])'?n.tagName==='BUTTON'&&!n.disabled:s.startsWith('.')&&String(n.className||'').split(/\s+/).includes(s.slice(1));}
const rawCreate=context.document.createElement;
context.document.createElement=function(tag){const n=rawCreate(tag);n.querySelectorAll=sel=>all(n).slice(1).filter(x=>sel.split(',').some(s=>match(x,s)));n.querySelector=sel=>n.querySelectorAll(sel)[0]||null;n.classList={contains:x=>String(n.className||'').split(/\s+/).includes(x),add:(...xs)=>{n.className=[...new Set(String(n.className||'').split(/\s+/).filter(Boolean).concat(xs))].join(' ');},remove:(...xs)=>{n.className=String(n.className||'').split(/\s+/).filter(x=>!xs.includes(x)).join(' ');}};return n;};
context.document.querySelector=selector=>all(overlay).find(n=>selector.split(',').some(s=>match(n,s)))||null;
context.document.querySelectorAll=selector=>all(overlay).filter(n=>selector.split(',').some(s=>match(n,s)));
context.document.body.appendChild=node=>{if(node.className==='soupir-modal-backdrop'){overlay=node;node.isConnected=true;node.remove=()=>{node.isConnected=false;if(overlay===node)overlay=null;};}return node;};
const rawPlay=context.Engine.play;context.Engine.play=(title,noHistory)=>{State.passage=title;rawPlay(title,noHistory);return null;};
function buttons(){return all(overlay).filter(n=>n.tagName==='BUTTON'&&!n.disabled&&!n.hidden&&clean(n.textContent)&&n.className!=='soupir-modal-close');}
function text(){return all(overlay).filter(n=>['H2','H3','P','STRONG'].includes(n.tagName)).map(n=>clean(n.textContent)).filter(Boolean);}
const byText=key=>buttons().find(b=>clean(b.textContent)===clean(S.t(key)));
// Curious, cautious and honest profile. No inspection of hidden outcomes.
const preferred=[/vérifier d'abord la dette/i,/donner les vingt jetons/i,/dire exactement|dire la vérité|avouer|être honnête/i,/^(continuer|poursuivre|compris|fermer|terminer)[.!]?$/i,/continuer (votre|son) chemin/i,/écouter|observer|regarder|demander|examiner|vérifier/i,/refuser|ne pas|laisser|partir|s'éloigner|passer|ignorer|quitter|renoncer/i,/aider|soutenir|prévenir|signaler|protéger|secourir/i,/parler|discuter|expliquer|attendre|reconstituer/i];
const violent=/vous battre|attaquer|frapper|tuer|menacer|empoisonner|braquer|agresser|arrangement plus intime/i;
function choosePreferred(bs){const calm=bs.filter(b=>!violent.test(b.textContent));for(const p of preferred){const c=calm.find(b=>p.test(b.textContent));if(c)return c;}return null;}
function click(kind,chosen,extra={}){report.events.push({clock:clock(),kind,text:text(),choices:buttons().map(b=>clean(b.textContent)),choice:clean(chosen.textContent),...extra});if(!deliberateClick(chosen)){stopped={reason:'choice did not transition',kind,choice:clean(chosen.textContent),clock:clock()};return false;}return true;}
// Modals that belong to hiring: answered the way a player who wants this job would.
function hiringModal(kind){
 if(kind==='infirmary-recruitment-modal'){const want=A.key==='infirmary:pharmacy'?'pharmacy':A.key==='infirmary:care'?'care':null;const type=S.InfirmaryDistrict.ensure().pendingRecruitment?.type;const b=byText('infirmary.district.recruitment.'+(type&&type===want&&!employed()?'accept':'refuse'));report.hiring.push({clock:clock(),kind,type,accepted:type===want});return b;}
 if(kind==='mycelium-recruitment-interest-modal'){const want=A.quizType;report.hiring.push({clock:clock(),kind,interested:!!want});return byText(want&&!employed()?'mycelium.recruitment.interest.open':'mycelium.recruitment.interest.no');}
 if(kind==='mycelium-recruitment-quiz-modal'){const quiz=S.MyceliumWorks._recruitmentQuiz,q=quiz?.questions?.[quiz.index];if(!q)return null;
  // The right answer is only offered to someone who knows it; otherwise admit it.
  return byText(`mycelium.recruitment.answer.${q}.correct`)||byText(`mycelium.recruitment.answer.${q}.unknown`);}
 if(kind==='mycelium-recruitment-passed-modal'){const type=S.MyceliumWorks._recruitmentQuiz?.type;report.hiring.push({clock:clock(),kind,type,accepted:type===A.quizType});return byText(type===A.quizType?'mycelium.recruitment.accept':'mycelium.recruitment.refuse');}
 if(kind==='mycelium-recruitment-failed-modal'){report.hiring.push({clock:clock(),kind,failed:true});return buttons()[0];}
 return undefined;}
let extortionBackAt=-1;
function drain(){if(processing||stopped)return;processing=true;try{for(let turn=0;turn<=250;turn++){if(turn===250){stopped={reason:'modal drain limit reached',kind:S.GameModal._modalKind,clock:clock()};break;}
 if(overlay){const kind=S.GameModal._modalKind||'';
  if(!buttons().length&&queue.length){const t=queue.shift();if(!cancelled.has(t.id))t.fn(...t.args);continue;}
  if(kind==='action-result-318'){report.events.push({clock:clock(),kind,text:text()});S.GameModal.close();continue;}
  // The expedition field screen is played by the field driver, not by clicks; once the run is over it is only a leftover.
  if(/expedition-run-modal/.test(kind)){if(S.ExpeditionYard?.ensure?.().activeRun)break;if(overlay&&overlay.remove)overlay.remove();overlay=null;S.GameModal._modalKind=null;continue;}
  const hire=hiringModal(kind);if(hire!==undefined){if(!hire){S.GameModal.close();continue;}if(!click(kind,hire))break;continue;}
  if(kind==='barracks-training-bump-modal'){const chosen=buttons().find(b=>/excuses|excuser|pardon|apolog/i.test(b.textContent));if(!chosen){stopped={reason:'unmapped training dispute',kind,clock:clock()};break;}if(!click(kind,chosen))break;continue;}
  if(kind==='restaurant-table-debate-modal'){const bs=buttons();const chosen=bs.find(b=>/écouter|ensemble|comprendre|partager|prudent|raisonnable|aider|discuter/i.test(b.textContent))||bs[0];if(!chosen){S.GameModal.close();continue;}if(!click(kind,chosen))break;continue;}
  if(kind.includes('context-event')||kind.includes('living-stor')||kind.includes('story-choice')||kind.includes('incident')||S.GameModal._locked){const bs=buttons();let chosen=null;
   if(kind.includes('lower-extortion-event')){const canGift=S.Economy.supply('foodRations')+S.Economy.supply('waterFlasks')>0&&extortionBackAt!==now();chosen=(canGift&&bs.find(b=>/offrir une de vos possessions/i.test(b.textContent)))||bs.find(b=>/les convaincre/i.test(b.textContent))||bs.find(b=>/les intimider/i.test(b.textContent))||bs.find(b=>/vous battre/i.test(b.textContent));}
   if(kind.includes('lower-extortion-gift-event')){chosen=bs.find(b=>/ration|flasque|eau/i.test(b.textContent))||bs.find(b=>!/retour|arrière|annuler|outil|gant|marteau/i.test(b.textContent));if(!chosen){extortionBackAt=now();chosen=bs.find(b=>/arrière|retour/i.test(b.textContent));}}
   if(!chosen)chosen=choosePreferred(bs);let fallback=false;if(!chosen&&bs.length===1){chosen=bs[0];fallback=true;}
   if(!chosen){chosen=bs.find(b=>!(/danger|hostile|devious/.test(b.className)||/attaquer|frapper|tuer|voler|menacer|forcer|empoisonner|braquer|agresser|extorquer|dérober|acheter|payer|donner \d+ jeton/i.test(b.textContent)));fallback=!!chosen;}
   if(!chosen){if(!S.GameModal._locked){report.warnings.push({clock:clock(),kind,text:text(),choices:bs.map(b=>clean(b.textContent))});S.GameModal.close();continue;}stopped={reason:'unmapped authored choice',kind,text:text(),choices:bs.map(b=>clean(b.textContent)),clock:clock()};break;}
   if(!click(kind,chosen,{fallback}))break;continue;}
  report.warnings.push({clock:clock(),kind,text:text(),choices:buttons().map(b=>clean(b.textContent))});S.GameModal.close();continue;
 }
 if(P.section('survivalState')?.pendingCollapse&&alive()){S.Survival.resolveCollapse();continue;}
 if(queue.length){const t=queue.shift();if(!cancelled.has(t.id))t.fn(...t.args);continue;}
 if(S.ActionResults.hasPending()){S.ActionResults.showNext();if(overlay)continue;}
 break;
 }}finally{processing=false;}}
function action(label,fn,detail={}){if(stopped||!alive())return false;const before=basic();let value;const t=S.ActionResults.begin(label);const previousScope=paymentScope;paymentScope=label;try{value=fn();}finally{S.ActionResults.end(t);}drain();paymentScope=previousScope;const after=basic();if(after.minute<before.minute)throw Error('Clock reversed: '+label);report.actions.push({clock:before.clock,action:label,detail,before,after,returned:value===undefined||value===null?null:typeof value==='object'?true:value});return value;}
const prep={1:()=>S.EntranceBarracks.prepareVisit(),3:()=>S.InfirmaryDistrict.prepareVisit(),4:()=>M.prepareVisit(),5:()=>S.InsectWorks.prepareVisit(),6:()=>S.MyceliumWorks.prepareVisit(),7:()=>S.Warehouses.prepareVisit(),8:()=>S.Workshops.prepareVisit(),9:()=>R.prepareVisit(),10:()=>S.LowerDistrict.prepareVisit(),11:()=>S.CouncilHouse.prepareVisit()};
function go(id,passage=null){if(stopped||!alive())return false;if(S.WorldState.locationId()!==id){action('travel',()=>S.World.travel(id),{destination:id,name:S.World.locationName(id)});if(stopped||!alive())return false;prep[id]?.();}
 else if(State.passage==='BastionHome'&&passage!=='BastionHome')context.Engine.play(S.World.location(id).passage);
 if(passage){context.Engine.play(passage);prep[id]?.();}return S.WorldState.locationId()===id;}
function atHome(){return H.ensure().assigned&&State.passage==='BastionHome';}
function home(){return H.ensure().assigned?go(H.ensure().locationId||10,'BastionHome'):go(10)&&false;}
function eatDrink(food=32){const threshold=Number(S.Survival.CONSUMPTION.flaskThirst);
 for(let i=0;i<4&&alive()&&!stopped&&P.thirst()>=threshold;i++){const b=P.thirst();if(atHome()&&H.ensure().water.clean>=1)action('drinkHome',()=>H.drinkStoredWater());else if(S.Economy.supply('waterFlasks')>0)action('drinkFlask',()=>S.Survival.drinkFlask());else break;if(P.thirst()>=b)break;}
 for(let i=0;i<3&&alive()&&!stopped&&P.hunger()>food;i++){if(P.hunger()<55&&mealOpportunity(45))break;const items=S.Economy.inventory();const at=items.findIndex(id=>['mushroomBroth','rootFlatbread'].includes(id));if(at>=0){const id=items[at];action('eatProvision',()=>S.Inventory.consumeProvision(id,at),{id});continue;}if(S.Economy.supply('foodRations')<=0)break;const b=P.hunger();action('eatRation',()=>S.Survival.consumeRation());if(P.hunger()>=b)break;}}
function considerBag(){if(stopped||!alive()||S.Inventory.equippedInSlot('back')||!M.marketIsOpen()||!S.Inventory.canAdd(1))return;const reserve=Math.max(16,Number(H.ensure().billing?.rate||0)+8);const id=['backpack','sturdySatchel'].find(id=>M.item(id)&&Number(M.ensure().stock[id])>0&&S.Economy.tokens()>=M.dailyPrice(id)+reserve);if(!id)return;action('buyBag',()=>M.buyItem(id),{id,price:M.dailyPrice(id)});if(S.Inventory.canEquip(id,{silent:true}))action('equipBag',()=>S.Inventory.equip(id),{id});}
let life=null;
function refill(water=2,food=1){if(!alive()||stopped)return;eatDrink();if(atHome()){for(let i=0;i<3&&S.Economy.supply('waterFlasks')<water&&H.ensure().water.clean>=1&&S.Inventory.canAdd(1);i++)action('fillFlask',()=>H.fillFlask());}
 if(S.Economy.supply('waterFlasks')>=water&&S.Economy.supply('foodRations')>=food)return;
 if(S.Economy.supply('waterFlasks')<water)life.keepRoomForWater(Math.max(1,water-S.Economy.supply('waterFlasks')));
 if(min()<360||min()>M.CLOSE_MINUTE-60){block('marketClosed');return;}if(!go(4))return;M.prepareVisit();considerBag();
 for(const [id,res,target] of [['waterFlask','waterFlasks',water],['foodRation','foodRations',food]])for(let i=0;i<target+1&&S.Economy.supply(res)<target&&alive()&&!stopped;i++){
  const b=S.Economy.supply(res);if(!M.marketIsOpen()){block('marketClosed');break;}if(!S.Inventory.canAdd(1)){block('inventoryFull',id);break;}
  if(S.Economy.tokens()>=M.dailyPrice(id))action('buy:'+id,()=>M.buyItem(id),{price:M.dailyPrice(id)});else if(M.canBuyItemOnCredit(id))action('credit:'+id,()=>M.buyItemOnCredit(id),{price:M.dailyPrice(id)});else{block('essentialUnaffordable',id);break;}
  if(S.Economy.supply(res)<=b){block('marketPurchaseRefused',id);break;}
 }}
function mealOpportunity(lead=15){const m=min(),st=R.ensure();return Object.entries(R.MEAL_WINDOWS).find(([id,w])=>m>=w.start-lead&&m<w.end-30&&!st.mealsTaken[R.mealKey(id)]);}
function meal(threshold=20){if(!alive()||stopped||P.hunger()<threshold)return false;if(!mealOpportunity(0))return false;if(!go(9))return false;const id=R.mealWindow();if(!id||!R.isOpen())return false;const key=R.mealKey(id);if(R.ensure().mealsTaken[key])return false;const before=P.hunger(),price=R.mealPrice(),cash=S.Economy.tokens(),t=clock();
 // Keep enough for the next essentials rather than eating the last tokens away.
 if(cash>=price&&cash-price>=2)action('restaurantMeal',()=>R.eatMeal(),{price,window:id});else if(R.canEatMealOnCredit()&&P.hunger()>45)action('restaurantCredit',()=>R.eatMealOnCredit(),{price,window:id});else{block('restaurantSkipped',{price,window:id});return false;}
 const served=!!R.ensure().mealsTaken[key];report.meals.push({clock:t,window:id,price,served,hungerBefore:before,hungerAfter:P.hunger(),cashBefore:cash,cashAfter:S.Economy.tokens()});return served;}
function waitUntil(target){for(let i=0;i<50&&min()<target&&alive()&&!stopped;i++){const b=now();eatDrink();if(P.hunger()>36&&S.Economy.supply('foodRations')===0&&min()>5*60&&min()<19*60)meal();eatDrink();if(P.hunger()>65||P.thirst()>65){if(min()>=6*60&&min()<M.CLOSE_MINUTE-60){refill(1,1);eatDrink();}if(P.hunger()>80||P.thirst()>80){block('urgentNeedsBeforeWaiting');break;}}action('wait',()=>S.GameTime.waitThirtyMinutes());if(now()<=b){block('waitNoProgress');break;}if(min()<30)break;}}
function homeEvent(){if(!atHome()||stopped||!alive())return;H.maybeHomeEvent();const e=H.ensure().homeEvent;if(!e||e.resolved)return;const choice={intrusion:'secure',leak:'repair',ash:'clean',roommate:'discuss',neighbor:'help',racket:S.Economy.tokens()>=8?'pay':'negotiate',service:'honor'}[e.type];if(!choice){block('homeEventUnknown',e.type);return;}action('homeEvent:'+e.type,()=>H.resolveHomeEvent(choice),{choice});}
// Never go to bed thirsty with nothing to drink: the night alone adds a lot of thirst.
function sleep(hours=8){if(stopped||!alive())return;hours=[8,6,4,2].find(h=>h<=Number(hours))||2;home();eatDrink(18);if((P.thirst()>=30||S.Economy.supply('waterFlasks')===0)&&min()<M.CLOSE_MINUTE-60){refill(1,1);home();eatDrink(18);}if(atHome()){homeEvent();eatDrink(25);action('sleep:'+hours,()=>H.rest(hours));}else action('sleepOutside:'+hours,()=>H.sleepOutside(hours));}
function care(){const wounds=S.Survival.activeInjuries();if(!(wounds.some(i=>i.severity>=18)||S.Survival.currentIllness()||P.health()<65))return false;const I=S.InfirmaryDistrict,k=wounds.length||S.Survival.currentIllness()?(wounds.some(x=>x.severity>=30)||S.Survival.currentIllness()?'deep':'dressing'):'recovery';const owed=(()=>{const m=S.UnderworldCareer?.ensure?.().mission;return m&&m.done?Number(m.due)||0:0;})(),urgent=P.health()<35;if(S.Economy.tokens()<I.treatmentPrice(k)+(urgent?0:owed+life.rentDueSoon())){block('careUnaffordable',k);return false;}if(!go(3))return false;if(!I.canReceiveTreatment(k)){block('careUnavailable',k);return false;}return action('treatment:'+k,()=>I.receiveTreatment(k),{price:I.treatmentPrice(k)});}
// Observe actual work resolution; never influence dice or probabilities.
let lastRoll=null;const resolve=S.InteractionResolution.resolve.bind(S.InteractionResolution);S.InteractionResolution.resolve=(person,opts)=>{const r=resolve(person,opts);if(/underworld/.test(String(opts?.action)))(report.uwRolls=report.uwRolls||[]).push({day:S.WorldState.currentDay(),action:opts.action,outcome:r.outcome,chance:r.chance??null,components:r.components?Object.fromEntries(Object.entries(r.components).filter(([,v])=>v).map(([k,v])=>[k,Math.round(v*10)/10])):null});if(opts?.context==='work')lastRoll={action:opts.action,outcome:r.outcome,chance:r.chance??null,components:r.components?Object.fromEntries(Object.entries(r.components).filter(([,v])=>v).map(([k,v])=>[k,Math.round(v*10)/10])):null};return r;};
const ctx={action,block,employed,talk:(p,o)=>conversation(p,o),go:(id,passage)=>go(id,passage),alive:()=>alive()&&!stopped,minute:()=>min(),day:()=>S.WorldState.currentDay(),settle:()=>drain(),eatDrink:()=>eatDrink(),needsBreak:()=>P.fatigue()>70||P.hunger()>60||P.thirst()>55||P.health()<45,home:()=>home(),tokens:()=>S.Economy.tokens(),reserve:()=>Math.max(8,Number(H.ensure().billing?.arrears||0)+6)+life.careReserve(),wait:()=>action('wait',()=>S.GameTime.waitThirtyMinutes()),sleep:h=>sleep(h),hired:()=>report.promotions.push({clock:clock(),grade:career().grade,entry:true}),promoted:(grade,from)=>report.promotions.push({clock:clock(),grade,from})};
function promotionCheck(){const c=career(),g=grades(),req=A.requirements(c.grade+1);if(!req)return;const need=requiredSkills(req,g[c.grade]?.skills);const sup=A.supervisor();report.promotionChecks.push({clock:clock(),grade:c.grade,shifts:c.shifts??c.routes,standing:c.standing,trust:sup?.playerRelation?.trust??null,requirements:req,skills:Object.fromEntries(Object.entries(need).map(([k,n])=>[k,{need:n,have:C.skillValue(k),cap:C.skillCap(k)}]))});}
function topUpBeforeShift(){if(P.thirst()>=8&&S.Economy.supply('waterFlasks')>0)action('drinkBeforeShift',()=>S.Survival.drinkFlask());if(P.hunger()>=20){const items=S.Economy.inventory();const at=items.findIndex(id=>['mushroomBroth','rootFlatbread'].includes(id));if(at>=0)action('eatBeforeShift',()=>S.Inventory.consumeProvision(items[at],at));else if(S.Economy.supply('foodRations')>0)action('eatBeforeShift',()=>S.Survival.consumeRation());}}
function work(){if(!alive()||stopped)return false;eatDrink();if(!go(A.location,A.passage||null))return false;A.prepare();
 if(!employed()){if(S.Careers.hasActive()){block('otherCareerActive');return false;}const ok=A.recruit(ctx);report.hiring.push({clock:clock(),attempt:true,hired:employed()});if(!ok||!employed())return false;report.promotions.push({clock:clock(),grade:career().grade,entry:true});}
 const cc=career(),g=grades()[cc.grade];if(!S.Careers.canWorkToday(cc)){block('alreadyWorked');return false;}if(!A.isOpen()){block('workplaceClosed');return false;}
 if(g.duration&&!A.canFit(g.duration)){block('tooLateForShift');return false;}
 if(g.duration){const risk=S.Survival.activityRiskAssessment(g.duration,{...(g.activity||{}),skills:g.skills});if(risk.reasons.length){block('shiftRisk',risk.reasons);return false;}}
 // Arrive fed and watered: hunger and thirst weigh on every work roll.
 topUpBeforeShift();const before=snapshot();lastRoll=null;action('shift',()=>A.shift(ctx),{grade:cc.grade,duration:g.duration});const after=snapshot();
 report.shifts.push({clock:before.clock,grade:before.grade,result:lastRoll,completed:after.shifts>before.shifts,deltaMoney:after.tokens-before.tokens,deltaStanding:(after.standing||0)-(before.standing||0)});
 promotionCheck();const pending=career().pendingPromotion;if(pending!==null&&pending!==undefined&&alive()&&!stopped){action('acceptPromotion',()=>A.accept(),{grade:pending});report.promotions.push({clock:clock(),grade:career().grade,shifts:career().shifts??career().routes,standing:career().standing});}
 return after.shifts>before.shifts;}
const talked=new Map(),contacts=new Map();let preferredColleague=null;
function conversation(person,{mentor=false,recruit=null,want=[]}={}){if(stopped||!alive()||!person||!N.isVisibleToPlayer(person)||!N.conversationAvailability(person).available){block('conversationUnavailable',name(person));return false;}
 const prevScope=paymentScope;paymentScope='conversation';const cashBefore=S.Economy.tokens();const before=rel(person),oldXp=levels(),seenMentors=new Set(focus.filter(k=>S.Mentors.isDiscovered(k))),location=S.WorldState.locationId(),steps=[];
 let current=S.GameModal.prepareConversation(person,{text:N.conversationOpening(person)},false,location);
 const render=(input,continuing)=>{const root=context.document.createElement('div');let decorated=input,available=[];const d=S.ConversationProviders.decorateResult,add=S.GameModal.addConversationAction;
  try{S.ConversationProviders.decorateResult=function(...a){decorated=d.apply(this,a);return decorated;};S.GameModal.addConversationAction=function(_a,_p,_r,_c,def){available.push({id:def.actionId,label:def.directLabel||S.t(def.labelKey,def.variables||{})});return add.apply(this,arguments);};S.GameModal.renderConversationContent(root,person,input,continuing,location,()=>{});}finally{S.ConversationProviders.decorateResult=d;S.GameModal.addConversationAction=add;}
  return {result:decorated,available,text:clean(root.children.find(x=>x.className==='conversation-opening')?.textContent)};};
 let view=render(current,false);const opening=view.text,used=new Set();let refused=false;
 for(let i=0;i<6&&alive();i++){const ids=view.available.map(a=>a.id),r=view.result;let chosen=null;
  if(recruit){const p='centralSquareRecruitment:';chosen=[`${p}ask:${recruit}`,`${p}request:${recruit}`,`${p}answer:${recruit}:past`,`${p}answer:${recruit}:persuade`].find(x=>ids.includes(x)&&!used.has(x));}
  // Mentors: only take a lesson in a skill the career needs next.
  if(!chosen&&r?.mode==='mentorPitch')chosen=(want.length?ids.find(x=>x.startsWith('mentor:pitch:')&&want.some(k=>x.includes(':'+k+':')||x.includes(k))&&x.endsWith(':learn')):null)||ids.find(x=>x.startsWith('mentor:pitch:')&&x.endsWith(':learn'));
  else if(!chosen&&r?.mode==='mentorOffer'){const useful=!want.length||want.includes(r.skillId);chosen=useful&&S.Economy.tokens()>=Number(r.cost||0)+life.careReserve()+6?ids.find(x=>x.startsWith('mentor:take:')):ids.find(x=>x.startsWith('mentor:decline:'));}
  else if(!chosen&&r?.followUp)chosen=ids.find(x=>x.startsWith('abandon:'));
  else if(!chosen&&r?.npcInitiative)chosen=ids.find(x=>/^(npc:).*(refuse|decline|calm|leave)/.test(x))||ids.find(x=>/^(npc:).*accept/.test(x));
  else if(!chosen&&r?._npcPrivate245?.phase==='request')chosen=ids.find(x=>x.startsWith('private245:listen:'));
  else if(!chosen&&!r?.mode){if(mentor||want.some(k=>S.Mentors.knownName(k)&&S.Mentors.knownName(k)===name(person)))chosen=ids.find(x=>x==='mentor:request'&&!used.has(x));
   if(!chosen&&!recruit)chosen=(mentor?['work:workTalk','work','smallTalk','social:friendlyGesture','social:compliment']:['work:workTalk','social:friendlyGesture','smallTalk','social:compliment','social:joke','work']).find(x=>ids.includes(x)&&!used.has(x));}
  if(!chosen||chosen==='leave')break;used.add(chosen);const next=S.GameModal.dispatchConversationAction(person,chosen,view.result);if(next?.launchLiving246||next?.launchIntimacy){steps.push({action:chosen,unhandledLaunch:true});stopped={reason:'unmapped conversation scene',person:name(person),action:chosen,clock:clock()};break;}view=render(next,true);steps.push({action:chosen,text:view.text,mode:next?.mode||null,skill:next?.skillId||null,cost:next?.cost??null,outcome:next?.memoryOutcome||null,availableBefore:ids});
  if(next?.endConversation||employed()&&recruit)break;if(chosen.startsWith('abandon:')||next?.memoryOutcome==='negative'||chosen.startsWith('mentor:decline:')){refused=true;break;}if(!mentor&&!recruit&&used.size>=3&&!next?.followUp&&!next?.mode&&!next?.npcInitiative)break;}
 const interception=S.ConversationProviders.beforeLeave(person,{conversationResult:view.result,playerLocation:location});if(interception){view=render(interception,true);steps.push({action:'leaveInterception',text:view.text});}
 N.finishConversation(person);drain();paymentScope=prevScope;const newXp=levels(),found=focus.filter(k=>!seenMentors.has(k)&&S.Mentors.isDiscovered(k));
 for(const l of steps.filter(x=>x.action.startsWith('mentor:take:')))report.mentorLessons.push({clock:clock(),person:name(person),skill:l.skill||l.action.split(':')[2],useful:!want.length||want.includes(l.skill||l.action.split(':')[2]),cost:cashBefore-S.Economy.tokens()});
 report.conversations.push({clock:clock(),person:name(person),location,recruit,mentor,steps:steps.map(s=>s.action),before,after:rel(person),discoveredMentors:found});talked.set(person.id,(talked.get(person.id)||0)+1);contacts.set(person.id,{refused,positive:steps.some(x=>x.outcome==='positive'),lastDay:S.WorldState.currentDay()});return true;}
function socialize(day){if(stopped||!alive()||!employed()||P.fatigue()>76||P.hunger()>70||P.thirst()>65)return;const c=career(),known=new Set([c.supervisorId,...(c.teamIds||[])].filter(Boolean));if(!known.size){block('noKnownColleague');return;}let people=[];for(const dest of [...new Set([S.WorldState.locationId(),A.location,9,4])]){if(min()>19*60||!go(dest))break;people=S.World.presentPeople().filter(p=>known.has(p.id)&&p.alive&&Number(p.age)>=18&&N.conversationAvailability(p).available);if(people.length)break;}if(!people.length){block('noAvailableCoworker');return;}
 const eligible=people.filter(p=>p.id!==c.supervisorId&&(!contacts.get(p.id)?.refused||day-contacts.get(p.id).lastDay>=5)).sort((a,b)=>(contacts.get(a.id)?.lastDay??-100)-(contacts.get(b.id)?.lastDay??-100));const sup=people.find(p=>p.id===c.supervisorId&&(!contacts.get(p.id)?.refused||day-contacts.get(p.id).lastDay>=5));
 // The boss every few days (trust gates promotions), colleagues otherwise.
 const req=A.requirements(c.grade+1),trust=Number(A.supervisor()?.playerRelation?.trust)||0,trustBlocks=req&&req.trust!=null&&trust<req.trust;
 // When trust is what blocks the next promotion, see the boss every day.
 const target=((trustBlocks||day%3===0)&&sup)?sup:eligible[0]||sup;if(!target){block('respectSocialDistance');return;}if(target.id!==c.supervisorId)preferredColleague=target.id;conversation(target);if(sup&&alive()&&!stopped)life.giftHostile(sup,c.standing);}
// Skills to work on: what the next promotion lacks first, then the posts after it.
function studyTargets(){const c=career(),g=grades(),grade=Math.max(0,c.grade),order=[];
 for(let next=grade+1;next<g.length&&next<=grade+2;next++){const req=A.requirements(next);if(!req)continue;const base=next===grade+1?g[grade]?.skills:g[next-1]?.skills;for(const [k,n] of Object.entries(requiredSkills(req,base)))if(C.skillValue(k)<n)order.push(k);}
 for(const k of g[Math.min(g.length-1,grade+1)]?.skills||[])order.push(k);
 order.push('learning');return [...new Set(order)].filter(k=>C.skillValue(k)<C.skillCap(k));}
function study(day){if(stopped||!alive()||P.fatigue()>70||P.hunger()>55||P.thirst()>55||min()>19*60){block('studyNeedsOrTime');return;}
 const want=studyTargets();if(!want.length)return;const reserve=Math.max(8,Number(H.ensure().billing?.arrears||0)+6,Number(H.ensure().billing?.rate||0)+4)+life.careReserve();
 const trainingSkill=want.find(k=>L.TRAINING_SKILLS.includes(k));
 if(trainingSkill&&want.indexOf(trainingSkill)<2&&S.Economy.tokens()>=reserve+L.trainingFee()&&min()<17*60&&P.fatigue()<55&&P.health()>=75&&L.ensure().daily.trainingSessions<L.TRAINING_DAILY_LIMIT){
  if(!go(1,'BarracksTrainingRoom'))return;eatDrink();const options=L.trainingActivityOptions(trainingSkill);const risk=S.Survival.activityRiskAssessment(L.TRAINING_MINUTES,options);if(!risk.reasons.length){const before=C.skillValue(trainingSkill),cash=S.Economy.tokens();action('physicalTraining',()=>L.requestTraining(trainingSkill,()=>S.Navigation.refresh('BarracksTrainingRoom')),{skill:trainingSkill});report.trainingSessions.push({clock:clock(),skill:trainingSkill,before,after:C.skillValue(trainingSkill),cost:cash-S.Economy.tokens()});return;}block('physicalTrainingRisk',risk.reasons);}
 // Read first the book of the skill that blocks the next promotion.
 let id=L.ownedBookIds().filter(id=>want.includes(L.BOOKS[id].skill)&&!L.bookProgress(id).complete).sort((x,y)=>want.indexOf(L.BOOKS[x].skill)-want.indexOf(L.BOOKS[y].skill))[0];
 if(id&&want.indexOf(L.BOOKS[id].skill)>0&&day%2!==0&&!L.ownedBookIds().some(b=>L.BOOKS[b].skill===want[0]&&!L.bookProgress(b).complete))id=null;
 if(!id&&day%2!==0){if(!go(11,'CouncilLibrary'))return;const options=L.availableBookIds().filter(x=>want.includes(L.BOOKS[x].skill)&&!L.ownsBook(x)).sort((a,b)=>want.indexOf(L.BOOKS[a].skill)-want.indexOf(L.BOOKS[b].skill)||Math.abs(L.BOOKS[a].level-Math.min(5,C.skillValue(L.BOOKS[a].skill)+1))-Math.abs(L.BOOKS[b].level-Math.min(5,C.skillValue(L.BOOKS[b].skill)+1))||L.BOOKS[a].price-L.BOOKS[b].price);id=options.find(x=>S.Economy.tokens()>=L.BOOKS[x].price+reserve)||null;
  if(id){const b=L.BOOKS[id];action('buyBook',()=>L.buyBook(id),{id,skill:b.skill,price:b.price});if(L.ownsBook(id))report.books.push({clock:clock(),action:'buy',id,skill:b.skill,price:b.price,rank:want.indexOf(b.skill),want:want.slice(0,4)});else id=null;}else block(options.length?'bookUnaffordable':'noRelevantBook',want.slice(0,4));}
 if(id&&L.ownsBook(id)){if(!home())return;eatDrink();const mins=L.bookReadingOptions(id).filter(m=>m<=120).at(-1);if(mins&&P.fatigue()<72){const before=L.bookProgress(id).minutesRead;action('readBook',()=>L.readOwnedBook(id,mins),{id,skill:L.BOOKS[id].skill,minutes:mins});report.books.push({clock:clock(),action:'read',id,skill:L.BOOKS[id].skill,minutes:L.bookProgress(id).minutesRead-before});}return;}
 // Mentors: only the visible roster; known mentors for a wanted skill first.
 const desired=want.filter(k=>S.Mentors.isDiscovered(k)).map(k=>S.Mentors.knownName(k));const route=[A.location,9,4,11,A.location,7],dest=route[(day+Math.floor(day/3))%route.length];if(!go(dest))return;const visible=S.World.presentPeople().filter(p=>p.alive&&Number(p.age)>=18&&N.conversationAvailability(p).available);const candidate=visible.find(p=>desired.includes(name(p)))||visible.find(p=>p.id===preferredColleague&&!contacts.get(p.id)?.refused)||visible.find(p=>contacts.get(p.id)?.positive)||visible.find(p=>!talked.has(p.id))||visible[0];if(candidate)conversation(candidate,{mentor:true,want});else block('mentorSearchNoContact',dest);}
// Character built for the career: former trade, then points into its skills.
const TRAITS={pharmacien:'keenEyes',magasinier:'keenEyes',marchand:'charismatic',coursier:'tough',manutentionnaire:'tough','coupe-ronde':'tough','presse-myc':'tough','eleveur-insectes':'tough',reparateur:'inventive',reserve:'steadyHands'};
try{
 selectAuditLanguage(S,context,'fr');context.settings.soupirDifficulty=arg('difficulty','hard');report.difficulty=context.settings.soupirDifficulty;
 State.variables=baseVariables(S,{rngState:{version:1,seed,counters:{},persistent:{}},bastionName:'Fer-Creux',location:'quarantine',locationId:1,bastionMapSeen:false,bastionStatus:'newArrival',inventoryUnlocked:false});State.passage='AdmissionCorridor';
 const ch=C.ensureCharacter();ch.name='Ivo';const occ=C.data.occupations.find(o=>o.id===A.occupation)||{};ch.age=Math.min(Number(occ.maxAge||30),Math.max(Number(occ.minAge||18),30));ch.sex='male';ch.musculature='average';if(!C.selectOccupation(A.occupation))throw Error('Former occupation refused');C.selectBackground('anotherBastion');const trait=A.trait||TRAITS[careerId]||'tough';if(!C.toggleTrait(trait)?.ok)throw Error('Trait refused '+trait);
 const early=[...new Set([...(grades()[0]?.skills||[]),...(grades()[1]?.skills||[]),...(grades()[2]?.skills||[])])];
 const allocation=[...new Set([...early,'endurance','learning','composure',...careerSkills,'observation','persuasion'])];let k=0;while(C.skillPointsRemaining()>0&&k<200){const id=allocation[k++%allocation.length];if(C.skillValue(id)<C.skillCap(id))C.addSkillPoint(id);}if(C.skillPointsRemaining()!==0)throw Error('Unspent skill points');ch.medicalCleared=true;ch.interrogationComplete=true;ch.creationComplete=true;
 S.Admission.prepare();S.WorldState.setMapSeen(true);S.World.arrive(3);State.passage='BastionInfirmaryArrival';S.NPC.ensurePopulation();H.assign('shared');S.World.ensure();L.initializeLibraryStock();for(const id of (S.Admission.occupationItems()[A.occupation]||[]))if(S.Inventory.canEquip(id,{silent:true}))S.Inventory.equip(id);drain();
 life=createLife({S,P,H,go,action,block,report,min,now,alive,isStopped:()=>stopped,home,prep,homeDistrict:A.location});
 paymentScope='dailyLife';report.profile={career:careerId,label:A.label,occupation:ch.occupation,trait,allocations:clone(ch.skillAllocations),start:snapshot()};
 const seenDays=new Set();let loops=0;
 while(alive()&&!stopped&&S.WorldState.currentDay()<=days&&loops++<days*4){const day=S.WorldState.currentDay(),startMin=now();if(seenDays.has(day)){sleep(8);if(now()===startMin)throw Error('No time progression');continue;}seenDays.add(day);console.log('DAY',day,S.Economy.tokens(),P.health(),career().grade);const initial=snapshot();
  eatDrink(45);if(min()<6*60)waitUntil(6*60);if(stopped||!alive())break;if(P.hunger()>18)meal(18);eatDrink();if(S.Economy.supply('waterFlasks')<2||S.Economy.supply('foodRations')<1)refill(2,1);care();eatDrink();life.payBills();let worked=false;
  if(alive()&&!stopped){if(P.fatigue()>38){home();eatDrink();if(atHome())action('preShiftNap',()=>H.rest(2));}eatDrink();worked=work();}
  if(!worked&&alive()&&!stopped&&min()<13*60&&P.fatigue()<55){if(P.hunger()>28)meal();eatDrink();if(P.fatigue()>38&&home())action('recoveryNap',()=>H.rest(2));eatDrink();worked=work();}
  if(!alive()||stopped)break;if(P.hunger()>18)meal(18);eatDrink();if(S.Economy.supply('waterFlasks')<1&&min()<M.CLOSE_MINUTE-75)refill(2,1);
  life.payBills();if(!employed())life.oddJob({reason:'waitingForHire',maxFatigue:55,latestStart:17*60});else life.freeTimeWork();life.payBills();care();eatDrink();
  if(min()<18*60&&S.Survival.medicalDebt().amount===0){study(day);if(min()<17*60&&P.fatigue()<60)study(day);}if(min()<18*60&&P.fatigue()<65)socialize(day);if(!alive()||stopped)break;
  if(P.fatigue()>76&&min()<17*60&&home()){eatDrink();action('afternoonNap',()=>H.rest(2));}if(P.hunger()>18)meal(18);eatDrink();if(min()<M.CLOSE_MINUTE-75&&(S.Economy.supply('waterFlasks')<2||S.Economy.supply('foodRations')<1))refill(2,1);home();homeEvent();eatDrink(25);if(P.fatigue()<48&&min()<22*60&&!stopped&&alive())waitUntil(22*60);if(A.night&&!stopped&&alive()){A.night(ctx);if(!alive()||stopped)break;home();eatDrink(25);sleep(6);}else{if(!atHome())home();eatDrink(25);sleep(8);}if(!alive()||stopped)break;
  const end=snapshot();report.days.push({day,initial,end,worked});console.log('DAY',day,'end',end.tokens,end.health,end.grade,end.shifts);fs.writeFileSync(out,JSON.stringify({...report,final:end,partial:true},null,1));if(now()<=startMin)throw Error('No time progression in day '+day);
 }
}catch(e){report.errors.push(String(e.stack||e));console.error(e.stack||e);}
try{report.final=snapshot();if(A.stallReport)report.stall=A.stallReport();}catch(e){report.errors.push('snapshot: '+String(e.stack||e));}
report.stopped=stopped;report.hookErrors=S.WorldTimeHooks.peekErrors();report.elapsedSeconds=Math.round((performance.now()-started)/100)/10;
report.cityCrises=S.CityCrises?{history:S.CityCrises.state().history,active:S.CityCrises.state().active,marks:S.CityCrises.state().marks}:null;fs.writeFileSync(out,JSON.stringify(report,null,1));
const f=report.final||{};console.log(JSON.stringify({career:careerId,seed,days:report.days.length,alive:!f.terminal,grade:f.grade,tokens:f.tokens,shifts:report.shifts.length,promotions:report.promotions.length,oddJobs:report.oddJobs?.length||0,conversations:report.conversations.length,booksBought:report.books.filter(b=>b.action==='buy').map(b=>b.skill),lessons:report.mentorLessons.map(l=>l.skill),blocks:report.blocks,errors:report.errors,stopped,seconds:report.elapsedSeconds}));
