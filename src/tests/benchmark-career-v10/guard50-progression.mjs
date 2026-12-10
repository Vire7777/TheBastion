#!/usr/bin/env node
/* SOUPIR v0.3.90 - guard career progression. Not a human playtest.
   No historical benchmark controller, no clock jumps after initialization,
   no disabled world hooks, no injected wages, skill advances or relationships. */
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {loadAndValidateManifest,createBundle} from '../../build/javascript-tools.mjs';
import {createRuntime,baseVariables} from '../runtime-fixture.mjs';
import {selectAuditLanguage} from '../qa-language-052.mjs';
const arg=(n,d)=>{let i=process.argv.indexOf('--'+n);return i<0?d:process.argv[i+1];};
const days=Number(arg('days','50')), seed=arg('seed','guard-v1-A'),out=arg('out','guard-result.json');
if(!Number.isInteger(days)||days<1||days>100)throw Error('Days must be 1..100');
const build='guard';
const strategy=arg('strategy','buffered');if(!['buffered','academy','career','direct'].includes(strategy))throw Error('Unknown strategy');
const started=performance.now();
const {setup:S,State,context}=createRuntime(createBundle(loadAndValidateManifest()));
const C=S.CharacterCreation,W=S.Workshops,L=S.Learning,H=S.Housing,R=S.CommunalRestaurant,M=S.CentralSquare,P=S.PlayerState,N=S.NPC,I=S.InfirmaryDistrict,B=S.EntranceBarracks;
const report={protocol:'guard-v3-50-promotion-preparation',strategy,creationBuild:build,studyPlans:[],mentorSearches:[],gameVersion:S.GAME_VERSION,nominalSalaries:B.GRADES.map(g=>g.pay),hydrationPolicy:{normal:44,ordinaryStock:2,workWater:'no guaranteed water; rations per grade'},recruitment:[],promotionGifts:[],incidents:[],sharedRations:[],tableVisits:[],suppliesEarned:[],promotionChecks:[],trainingSessions:[],inventoryManagement:[],creditPayments:[],creditHistory:[],rentPayments:[],daysRequested:days,seed,days:[],actions:[],shifts:[],promotions:[],conversations:[],books:[],mentorLessons:[],meals:[],housingQuotes:[],events:[],warnings:[],blocks:{},errors:[],scope:'Real core engine, simulated DOM and timers, post-medical entry fixture. Not a physical browser or human playtest.'};
const clean=x=>String(x??'').replace(/\s+/g,' ').trim(),clone=x=>JSON.parse(JSON.stringify(x));
const clock=()=>S.WorldState.clock(),now=()=>S.WorldState.absoluteMinute(),min=()=>S.WorldState.minuteOfDay(),alive=()=>!S.GameTime.terminalState();
const career=()=>B.ensure().career,focus=['combat','endurance','composure','survival','strength','agility','navigation','observation','oratory','willpower'];
const levels=()=>Object.fromEntries(focus.map(k=>[k,{level:C.skillValue(k),xp:Math.round(L.experience(k)*100)/100,cap:C.skillCap(k)}]));
const rel=p=>p?clone(p.playerRelation||{}):null,name=p=>p?N.displayName(p):null;
let paymentScope='initialization';
report.tokenFlows=[];
// Audit the billing hook separately so automatic rent payments do not get
// mislabeled as purchases or sleep. These wrappers do not change balances.
const billDay=H.processBillingDay.bind(H);H.processBillingDay=function(...args){const prior=paymentScope,before=S.Economy.tokens();paymentScope='rent';try{return billDay(...args);}finally{const paid=before-S.Economy.tokens();if(paid)report.rentPayments.push({clock:clock(),paid});paymentScope=prior;}};
const createDebt=S.EconomicPressure.addDebt.bind(S.EconomicPressure);S.EconomicPressure.addDebt=function(...args){const debt=createDebt(...args);if(debt)report.creditHistory.push({clock:clock(),action:'borrow',debt:clone(debt)});return debt;};
const processOverdue=S.EconomicPressure.processOverdueDebts.bind(S.EconomicPressure);S.EconomicPressure.processOverdueDebts=function(...args){const before=new Map(S.EconomicPressure.debts().map(d=>[d.id,d.amount]));const result=processOverdue(...args);for(const d of S.EconomicPressure.debts()){if(d.amount>(before.get(d.id)??d.amount))report.creditHistory.push({clock:clock(),action:'lateFee',id:d.id,amount:d.amount-(before.get(d.id)??d.amount),total:d.amount});}return result;};
const setTokens=S.Economy.setTokens.bind(S.Economy);
S.Economy.setTokens=function(...args){const before=S.Economy.tokens();const result=setTokens(...args);const after=S.Economy.tokens();if(before!==after)report.tokenFlows.push({clock:clock(),scope:paymentScope,before,after,delta:after-before});return result;};
function basic(){return {clock:clock(),minute:now(),tokens:S.Economy.tokens(),health:P.health(),hunger:P.hunger(),thirst:P.thirst(),fatigue:P.fatigue()};}
function snapshot(){const c=career(),h=H.ensure(),s=S.Survival.ensure({skipRecovery:true}),sup=null;return {...basic(),place:State.passage,food:S.Economy.supply('foodRations'),water:S.Economy.supply('waterFlasks'),homeWater:h.water?.clean??0,stress:P.stress(),injuries:S.Survival.activeInjuries().map(x=>({type:x.type,severity:x.severity})),rescues:s.rescuesUsed,generalDebt:S.EconomicPressure.totalDebt(),generalDebts:clone(S.EconomicPressure.debts()),medicalDebt:S.Survival.medicalDebt().amount,medicalDebtDeadline:S.Survival.medicalDebt().deadlineMinute,medicalDebtNextAmount:S.Survival.medicalDebtNextAmount(),lastCollapseReason:s.lastCollapseReason||null,housingLevels:clone(h.levels),housingMaterials:clone(h.materials),housing:h.assigned?h.type:'none',rent:h.billing?.rate,arrears:h.billing?.arrears||0,employment:S.WorldState.employment(),grade:c.grade,gradeName:c.grade>=0?S.t(`barracks.grade.${c.grade}`):null,shifts:c.shifts,standing:c.standing,perks:['trainingRoom','trainingFree','routeMaps'].filter(k=>S.Careers.hasPerk(k)),localDiscount:S.Careers.localDiscount(1),skills:levels(),knownMentors:focus.filter(k=>S.Mentors.isDiscovered(k)),books:L.ownedBookIds().map(id=>({id,minutes:L.bookProgress(id).minutesRead,complete:L.bookProgress(id).complete})),terminal:S.GameTime.terminalState()};}
function block(k,detail=''){report.blocks[k]=(report.blocks[k]||0)+1;report.actions.push({clock:clock(),action:'block:'+k,detail});}
// DOM bridge for actual modal callbacks; browser saves, CSS and click timing excluded.
let overlay=null;const queue=[],cancelled=new Set();let timerId=0,stopped=null,processing=false;
// Deliberate UI input happens after the anti-double-click interval. Only the
// host UI clock advances here; GameTime remains governed by gameplay actions.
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
// This profile is curious and cautious. No inspection of hidden outcomes.
const preferred=[/vérifier d'abord la dette/i,/donner les vingt jetons/i,/dire exactement|dire la vérité|avouer|être honnête/i,/^(continuer|poursuivre|compris|fermer|terminer)[.!]?$/i,/continuer (votre|son) chemin/i,/écouter|observer|regarder|demander|examiner|vérifier/i,/refuser|ne pas|laisser|partir|s'éloigner|passer|ignorer|quitter|renoncer/i,/aider|soutenir|prévenir|signaler|protéger|secourir/i,/parler|discuter|expliquer|attendre|reconstituer/i];
function drain(){if(processing||stopped)return;processing=true;try{for(let turn=0;turn<=250;turn++){if(turn===250){stopped={reason:'modal drain limit reached',kind:S.GameModal._modalKind,clock:clock()};break;}
 if(overlay){const kind=S.GameModal._modalKind||'';if(kind==='action-result-318'){report.events.push({clock:clock(),kind,text:text()});S.GameModal.close();continue;}
  if(kind.includes('context-event')||kind.includes('living-stor')||kind.includes('story-choice')){const bs=buttons();let chosen;
   const guardChoices={bench:'explain',bucket:'witness',guardbait:'walk',soup:'leave',package:'refuse',packageSearch:'surrender',mattress:'leave',smell:'refuse',gateSister:'deny'};
   for(const [incident,choice] of Object.entries(guardChoices)){
    const label=S.t('barracks.daily.'+incident+'.choice.'+choice);
    const button=bs.find(b=>clean(b.textContent)===clean(label));if(button){chosen=button;break;}
   }
   if(kind.includes('lower-extortion-event'))chosen=bs.find(b=>/offrir une de vos possessions/i.test(b.textContent))||bs.find(b=>/les convaincre/i.test(b.textContent));
   if(kind.includes('lower-extortion-gift-event'))chosen=bs.find(b=>/ration|flasque|eau/i.test(b.textContent))||bs.find(b=>!/retour|annuler|outil|gant|marteau/i.test(b.textContent));
   const nonViolent=bs.filter(b=>!/vous battre|attaquer|frapper|tuer|menacer|empoisonner|braquer|agresser|arrangement plus intime/i.test(b.textContent));
   if(!chosen)for(const pattern of preferred){chosen=nonViolent.find(b=>pattern.test(b.textContent));if(chosen)break;}
   let fallback=false;if(!chosen&&bs.length===1){chosen=bs[0];fallback=true;}if(!chosen){chosen=bs.find(b=>!(/danger|hostile|devious/.test(b.className)||/attaquer|frapper|tuer|voler|menacer|forcer|empoisonner|braquer|agresser|extorquer|dérober|acheter|payer|donner \d+ jeton/i.test(b.textContent)));fallback=!!chosen;}if(!chosen){stopped={reason:'unmapped authored choice',kind,text:text(),choices:bs.map(b=>clean(b.textContent)),clock:clock()};break;}
   report.events.push({clock:clock(),kind,text:text(),choices:bs.map(b=>clean(b.textContent)),choice:clean(chosen.textContent),fallback});if(!deliberateClick(chosen)){stopped={reason:'authored choice did not transition',kind,choice:clean(chosen.textContent),clock:clock()};break;}continue;}
  if(kind.startsWith('barracks-recruitment-')||kind==='survival-warning-modal'){
   const keys={'barracks-recruitment-intro-modal':'barracks.recruitment.start','barracks-recruitment-feedback-modal':'barracks.recruitment.continue','barracks-recruitment-result-modal':'barracks.recruitment.finish','survival-warning-modal':'survival.warning.cancel'};
   let key=keys[kind];
   // Independent role policy: protect gate, verify uncertainty, isolate contamination,
   // avoid unilateral rescue, preserve chain of command. One compassionate answer.
   if(kind==='barracks-recruitment-quiz-modal'){
    const q=B._recruitmentQuiz.questions[B._recruitmentQuiz.index];
    const policy={burnersGate:'defend',closingGate:'close',crocheuseTrace:'block',alertCrowd:'explain',contaminatedArrival:'isolate',abandonedPost:'cover',nightKnock:'verify',burnerExtra:'delay',dangerousOrder:'signal',woundedOutside:'observe'};
    key='barracks.recruitment.answer.'+q+'.'+policy[q];
   }
   const chosen=buttons().find(b=>clean(b.textContent)===clean(S.t(key)));
   if(!chosen){stopped={reason:'unmapped guard dialog',kind,text:text(),choices:buttons().map(b=>clean(b.textContent)),clock:clock()};break;}
   const entry={clock:clock(),kind,text:text(),choice:clean(chosen.textContent)};
   (kind==='survival-warning-modal'?report.events:report.recruitment).push(entry);
   if(!deliberateClick(chosen)){stopped={reason:'dialog did not transition',kind,clock:clock()};break;}continue;
  }
  if(kind==='barracks-training-bump-modal'){const bs=buttons();const chosen=bs.find(b=>/excuses|excuser|pardon|apolog/i.test(b.textContent));if(!chosen){stopped={reason:'unmapped training dispute',kind,text:text(),choices:bs.map(b=>clean(b.textContent)),clock:clock()};break;}report.events.push({clock:clock(),kind,text:text(),choices:bs.map(b=>clean(b.textContent)),choice:clean(chosen.textContent)});if(!deliberateClick(chosen)){stopped={reason:'training dispute did not transition',kind,clock:clock()};break;}continue;}
  if(kind==='restaurant-table-debate-modal'){const bs=buttons();const chosen=bs.find(b=>/écouter|ensemble|comprendre|partager|prudent|raisonnable|aider|discuter/i.test(b.textContent))||bs[0];if(!chosen){stopped={reason:'no table debate choice',kind,clock:clock()};break;}report.events.push({clock:clock(),kind,text:text(),choices:bs.map(b=>clean(b.textContent)),choice:clean(chosen.textContent)});if(!deliberateClick(chosen)){stopped={reason:'table debate choice did not transition',kind,clock:clock()};break;}continue;}
  if(S.GameModal._locked){stopped={reason:'unmapped locked modal',kind,text:text(),choices:buttons().map(b=>clean(b.textContent)),clock:clock()};break;}
  stopped={reason:'unmapped modal',kind,text:text(),choices:buttons().map(b=>clean(b.textContent)),clock:clock()};break;
 }
 if(P.section('survivalState')?.pendingCollapse&&alive()){S.Survival.resolveCollapse();continue;}
 if(queue.length){const t=queue.shift();if(!cancelled.has(t.id))t.fn(...t.args);continue;}
 if(S.ActionResults.hasPending()){S.ActionResults.showNext();if(overlay)continue;}
 break;
 }}finally{processing=false;}}
function action(label,fn,detail={}){if(stopped||!alive())return false;const before=basic();let value;const t=S.ActionResults.begin(label);const previousScope=paymentScope;paymentScope=label;try{value=fn();}finally{S.ActionResults.end(t);}drain();paymentScope=previousScope;const after=basic();if(after.minute<before.minute)throw Error('Clock reversed: '+label);report.actions.push({clock:before.clock,action:label,detail,before,after,returned:value===undefined?null:typeof value==='object'?true:value});return value;}
const prep={1:()=>S.EntranceBarracks.prepareVisit(),4:()=>M.prepareVisit(),8:()=>W.prepareVisit(),9:()=>R.prepareVisit(),10:()=>S.LowerDistrict.prepareVisit(),11:()=>S.CouncilHouse.prepareVisit(),3:()=>S.InfirmaryDistrict.prepareVisit()};
function go(id,passage=null){if(stopped||!alive())return false;if(S.WorldState.locationId()!==id){action('travel',()=>S.World.travel(id),{destination:id,name:S.World.locationName(id)});if(stopped||!alive())return false;prep[id]?.();}
 else if(State.passage==='BastionHome'&&passage!=='BastionHome')context.Engine.play(S.World.location(id).passage);
 if(passage){context.Engine.play(passage);prep[id]?.();}return S.WorldState.locationId()===id;}
function atHome(){return H.ensure().assigned&&State.passage==='BastionHome';}
function home(){return H.ensure().assigned?go(H.ensure().locationId||10,'BastionHome'):go(10)&&false;}
// No guaranteed shift provisions in v0.3.88. Keep the two-flask reserve.
function eatDrink(food=32,_legacyWater=44){const threshold=Number(S.Survival.CONSUMPTION.flaskThirst);
 for(let i=0;i<4&&alive()&&!stopped&&P.thirst()>=threshold;i++){const b=P.thirst();if(atHome()&&H.ensure().water.clean>=1)action('drinkHome',()=>H.drinkStoredWater());else if(S.Economy.supply('waterFlasks')>0)action('drinkFlask',()=>S.Survival.drinkFlask());else break;if(P.thirst()>=b)break;}
 for(let i=0;i<3&&alive()&&!stopped&&P.hunger()>food;i++){if(P.hunger()<55&&mealOpportunity(45)&&S.Economy.supply('foodRations')===0)break;const items=S.Economy.inventory();const at=items.findIndex(id=>['mushroomBroth','rootFlatbread'].includes(id));if(at>=0){const id=items[at];action('eatProvision',()=>S.Inventory.consumeProvision(id,at),{id});continue;}if(S.Economy.supply('foodRations')<=0)break;const b=P.hunger();action('eatRation',()=>S.Survival.consumeRation());if(P.hunger()>=b)break;}}
const capacityGifts=new Map();
function makeSpace(needed=1){if(S.Inventory.canAdd(needed)||stopped||!alive())return S.Inventory.canAdd(needed);if(S.Economy.supply('foodRations')<3||min()>19*60||!go(9))return false;const day=S.WorldState.currentDay(),used=capacityGifts.get(day)||new Set();capacityGifts.set(day,used);const c=career();for(const target of R.presentDiners().filter(p=>p.alive&&Number(p.age)>=18&&!used.has(p.id)).sort((a,b)=>Number(coworker(b))-Number(coworker(a)))){if(S.Inventory.canAdd(needed)||S.Economy.supply('foodRations')<=2||stopped||!alive())break;const before=S.Inventory.count(),beforeRel=rel(target);action('shareSurplus',()=>R.shareRationWith(target),{person:name(target),reason:'reserveWaterSpace'});if(S.Inventory.count()>=before)break;used.add(target.id);report.sharedRations.push({clock:clock(),person:name(target),before:beforeRel,after:rel(target),reason:'capacity'});report.inventoryManagement.push({clock:clock(),action:'shareSurplus',countBefore:before,countAfter:S.Inventory.count(),capacity:S.Inventory.capacity()});}return S.Inventory.canAdd(needed);}
function considerBag(){if(stopped||!alive()||S.Inventory.equippedInSlot('back')||!M.marketIsOpen()||!S.Inventory.canAdd(1))return;const reserve=Math.max(16,Number(H.ensure().billing?.rate||0)+8);const id=['backpack','sturdySatchel'].find(id=>M.item(id)&&Number(M.ensure().stock[id])>0&&S.Economy.tokens()>=M.dailyPrice(id)+reserve);if(!id)return;const before=S.Inventory.capacity(),price=M.dailyPrice(id);action('buyBag',()=>M.buyItem(id),{id,price});if(S.Inventory.canEquip(id,{silent:true}))action('equipBag',()=>S.Inventory.equip(id),{id});report.inventoryManagement.push({clock:clock(),action:'buyBag',id,price,capacityBefore:before,capacityAfter:S.Inventory.capacity()});}
function refill(water=2,food=1){if(!alive()||stopped)return;eatDrink();if(atHome()){for(let i=0;i<3&&S.Economy.supply('waterFlasks')<water&&H.ensure().water.clean>=1&&S.Inventory.canAdd(1);i++)action('fillFlask',()=>H.fillFlask());}
 if(S.Economy.supply('waterFlasks')>=water&&S.Economy.supply('foodRations')>=food)return;
 if(S.Economy.supply('waterFlasks')<water&&!S.Inventory.canAdd(1))makeSpace(1);
 if(min()<360||min()>M.CLOSE_MINUTE-60){block('marketClosed');return;}if(!go(4))return;M.prepareVisit();considerBag();
 for(const [id,res,target] of [['waterFlask','waterFlasks',water],['foodRation','foodRations',food]])for(let i=0;i<target+1&&S.Economy.supply(res)<target&&alive()&&!stopped;i++){
  const b=S.Economy.supply(res);if(!M.marketIsOpen()){block('marketClosed');break;}if(!S.Inventory.canAdd(1)){block('inventoryFull',id);break;}
  if(S.Economy.tokens()>=M.dailyPrice(id))action('buy:'+id,()=>M.buyItem(id),{price:M.dailyPrice(id)});else if(M.canBuyItemOnCredit(id))action('credit:'+id,()=>M.buyItemOnCredit(id),{price:M.dailyPrice(id)});else{block('essentialUnaffordable',id);break;}
  if(S.Economy.supply(res)<=b){block('marketPurchaseRefused',id);break;}
 }}
function restockFoodTarget(){const day=S.WorldState.currentDay();return career().grade>=0&&day%7!==6&&day%7!==0?0:1;}
function mealOpportunity(lead=15){const m=min(),st=R.ensure();return Object.entries(R.MEAL_WINDOWS).find(([id,w])=>m>=w.start-lead&&m<w.end-30&&!st.mealsTaken[R.mealKey(id)]);}
function meal(threshold=20){if(!alive()||stopped||P.hunger()<threshold)return false;if(S.Economy.supply('foodRations')>0&&P.hunger()<55)return false;const window=mealOpportunity(0);if(!window)return false;if(!go(9))return false;const id=R.mealWindow();if(!id||!R.isOpen())return false;const key=R.mealKey(id);if(R.ensure().mealsTaken[key])return false;const before=P.hunger(),price=R.mealPrice(),profile=R.ensure().mealProfiles[id],cash=S.Economy.tokens(),t=clock(),mode=cash>=price?'cash':'credit';if(cash>=price)action('restaurantMeal',()=>R.eatMeal(),{price,window:id,profile});else if(R.canEatMealOnCredit())action('restaurantCredit',()=>R.eatMealOnCredit(),{price,window:id,profile});else {block('restaurantUnaffordable',{price,window:id});return false;}const served=!!R.ensure().mealsTaken[key];report.meals.push({clock:t,window:id,profile,price,mode,served,hungerBefore:before,hungerAfter:P.hunger(),cashBefore:cash,cashAfter:S.Economy.tokens()});return served;}
function waitUntil(target){for(let i=0;i<50&&min()<target&&alive()&&!stopped;i++){const b=now();eatDrink();if(P.hunger()>36&&S.Economy.supply('foodRations')===0&&min()>5*60&&min()<19*60)meal();eatDrink();if(P.hunger()>65||P.thirst()>65){if(min()>=6*60&&min()<M.CLOSE_MINUTE-60){refill(1,1);eatDrink();}if(P.hunger()>80||P.thirst()>80){block('urgentNeedsBeforeWaiting');break;}}action('wait',()=>S.GameTime.waitThirtyMinutes());if(now()<=b){block('waitNoProgress');break;}if(min()<30)break;}}
function homeEvent(){if(!atHome()||stopped||!alive())return;H.maybeHomeEvent();const e=H.ensure().homeEvent;if(!e||e.resolved)return;const choice={intrusion:'secure',leak:'repair',ash:'clean',roommate:'discuss',neighbor:'help',racket:S.Economy.tokens()>=8?'pay':'negotiate',service:'honor'}[e.type];if(!choice){block('homeEventUnknown',e.type);return;}action('homeEvent:'+e.type,()=>H.resolveHomeEvent(choice),{choice});}
function sleep(hours=8){if(stopped||!alive())return;home();eatDrink(18);if(P.thirst()>=44&&S.Economy.supply('waterFlasks')===0&&min()<M.CLOSE_MINUTE-60){refill(1,1);home();eatDrink(18);}if(atHome()){homeEvent();eatDrink(25);action('sleep:'+hours,()=>H.rest(hours));}else action('sleepOutside:'+hours,()=>H.sleepOutside(hours));}
function payDebt(){if(stopped||!alive())return false;const d=S.Survival.medicalDebt();if(d.amount<=0)return false;const urgent=d.deadlineMinute-now()<1440;const reserve=urgent?2:5;if(S.Economy.tokens()<reserve+1){block('medicalDebtUnaffordable',{amount:d.amount,due:d.deadlineMinute});return false;}if(!go(3))return false;const budget=Math.max(0,S.Economy.tokens()-reserve),next=S.Survival.medicalDebtNextAmount();if(budget<=0)return false;const amount=budget>=d.amount?d.amount:budget>=next?next:Math.min(5,budget);if(amount<=0)return false;return action('payMedicalDebt',()=>S.Survival.payMedicalDebt(amount),{amount,due:d.deadlineMinute});}
function payGeneralDebt(){if(stopped||!alive())return;const debts=S.EconomicPressure.debts().sort((a,b)=>a.dueMinute-b.dueMinute);for(const d of debts){const reserve=2+(S.Economy.supply('waterFlasks')<1?1:0)+(S.Economy.supply('foodRations')<1?2:0);if(S.Economy.tokens()<d.amount+reserve){block('savingToRepayCredit',{id:d.id,amount:d.amount,reserve});continue;}const before=S.EconomicPressure.totalDebt();const amount=d.amount;action('payGeneralDebt',()=>S.EconomicPressure.payDebt(d.id),{id:d.id,creditor:S.EconomicPressure.creditorLabel(d),amount,due:d.dueMinute});report.creditPayments.push({clock:clock(),id:d.id,amount:before-S.EconomicPressure.totalDebt(),remaining:S.EconomicPressure.totalDebt()});}}
function care(){const wounds=S.Survival.activeInjuries();if(!(wounds.some(i=>i.severity>=18)||S.Survival.currentIllness()||P.health()<65))return false;if(!go(3))return false;const I=S.InfirmaryDistrict,k=wounds.length||S.Survival.currentIllness()?(wounds.some(x=>x.severity>=30)||S.Survival.currentIllness()?'deep':'dressing'):'recovery';if(!I.canReceiveTreatment(k)){block('careUnavailable',k);return false;}return action('treatment:'+k,()=>I.receiveTreatment(k),{price:I.treatmentPrice(k)});}
// Observe actual work resolution; never influence dice or probabilities.
let shiftResult=null;
const roll=B.roll.bind(B); B.roll=function(def){const r=roll(def);if(paymentScope==='guardShift')shiftResult=r;return r;};
const settle=S.EconomicPressure.settleWage.bind(S.EconomicPressure);
S.EconomicPressure.settleWage=function(pay,opts){const r=settle(pay,opts);if(opts?.locationId===1&&paymentScope==='guardShift')report.suppliesEarned.push({clock:clock(),nominal:pay,grade:opts.grade,pay:r.pay,ration:r.ration,water:r.water,withheld:r.withheld,substituted:r.substituted});return r;};
function seekRecruitment(){if(career().grade>=0)return true;if(B.applicationReason()){block('applicationUnavailable',B.applicationReason());return false;}action('guardApplication',()=>B.applyForGuard());return career().grade>=0;}
function work(){
 if(!alive()||stopped)return false;eatDrink();if(!go(1))return false;B.prepareVisit();
 if(career().grade<0&&!seekRecruitment())return false;
 if(!report.promotions.length)report.promotions.push({clock:clock(),grade:career().grade,entry:true,quizScore:B.ensure().application.lastQuizScore,shifts:career().shifts,standing:career().standing});
 const c=career(),g=B.GRADES[c.grade];if(!S.Careers.canWorkToday(c))return false;
 if(!B.shiftAvailable()){block('tooLateForShift');return false;}
 const risk=S.Survival.activityRiskAssessment(g.minutes,{...g.activity,skills:g.skills});if(risk.reasons.length){block('shiftRisk',risk.reasons);return false;}
 const before=snapshot();shiftResult=null;action('guardShift',()=>B.workShift(),{grade:c.grade,duration:g.minutes});const after=snapshot();
 report.shifts.push({clock:before.clock,grade:before.grade,gradeName:before.gradeName,result:shiftResult,completed:after.shifts>before.shifts,deltaMoney:after.tokens-before.tokens,before,after});
 const next=B.GRADES[c.grade+1];if(next)report.promotionChecks.push({clock:clock(),grade:c.grade,shifts:c.shifts,standing:c.standing,requirements:{minShifts:next.minShifts,minStanding:next.minStanding},pending:c.pendingPromotion});
 if(c.pendingPromotion!=null&&alive()&&!stopped){
  const target=c.pendingPromotion,average=g.skills.reduce((n,k)=>n+C.skillValue(k),0)/g.skills.length;
  const day=S.WorldState.currentDay();
  const buffer=target===1?(strategy==='academy'?20:strategy==='career'?18:13):target===2?(strategy==='academy'||strategy==='career'?30:23):30;
  const readiness=target===1?2.5:target===2?((strategy==='career'||strategy==='direct')?2.75:3.25):3.5;
  // Decline no offer forever: prefer experience and standing before a harder routine.
  // At the final grade, always accept a legally offered promotion.
  const ready=target===3||(c.standing>=buffer&&average>=readiness)||(day>=40&&c.standing>=B.GRADES[target].minStanding&&average>=readiness-.25);
  report.promotionChecks.at(-1).decision={target,buffer,readiness,average,ready,day};
  if(ready){action('acceptPromotion',()=>B.acceptPromotion());report.promotions.push({clock:clock(),grade:c.grade,gradeName:S.t('barracks.grade.'+c.grade),shifts:c.shifts,standing:c.standing,average});}
 }
 return after.shifts>before.shifts;
}
function guardIncident(){if(stopped||!alive()||P.fatigue()>60||P.hunger()>55||P.thirst()>55||min()>19*60||S.WorldState.locationId()!==1)return false;if(B.ensure().incidentSeenDay===S.WorldState.currentDay())return false;const id=B.dailyIncident();action('observeGuardIncident',()=>B.observeIncident(),{id});report.incidents.push({clock:clock(),id,result:clone(B.ensure().lastResult)});return true;}
function coworker(p){return p?.occupation==='guard';}
function shareWithCoworker(day){if(stopped||!alive()||day%5!==0||S.Economy.supply('foodRations')<3||P.fatigue()>65||min()>19*60||!go(9))return false;const target=R.presentDiners().find(p=>coworker(p)&&p.alive&&Number(p.age)>=18);if(!target)return false;const before=rel(target);action('shareRation',()=>R.shareRationWith(target),{person:name(target)});report.sharedRations.push({clock:clock(),person:name(target),before,after:rel(target)});return true;}
function joinTable(day){if(stopped||!alive()||day%7!==0||P.fatigue()>60||P.hunger()>55||P.thirst()>55||min()>19*60||!go(9)||!R.isOpen()||R.presentDiners().length<2)return false;const before=R.ensure().tableVisits;action('joinTable',()=>R.joinTable());report.tableVisits.push({clock:clock(),attempted:R.ensure().tableVisits>before,accepted:R.ensure().tableAccepted,rejected:R.ensure().tableRejected,debates:R.ensure().tableDebates});return true;}
function emergencyJob(){if(stopped||!alive()||S.Economy.tokens()>5||min()>17*60||P.fatigue()>55||P.hunger()>62||P.thirst()>50||P.health()<75||!go(1))return false;const id=['scrubBarracks','carryBarricades'].find(id=>S.CasualWork.canAccept(1,id,Object.keys(B.CASUAL_JOBS)));if(!id)return false;const j=B.CASUAL_JOBS[id];if(S.Survival.activityRiskAssessment(j.minutes,{intensity:j.intensity,heat:j.heat,skills:j.skills}).reasons.length)return false;action('extraGuardJob',()=>B.doCasualJob(id),{id});return true;}
const talked=new Map(),contacts=new Map();let preferredColleague=null;
function conversation(person,{mentor=false,wanted=[]}={}){if(stopped||!alive()||!person||!N.isVisibleToPlayer(person)||!N.conversationAvailability(person).available){block('conversationUnavailable',name(person));return false;}
 const prevScope=paymentScope;paymentScope='conversation';const cashBefore=S.Economy.tokens();const before=rel(person),oldXp=levels(),seenMentors=new Set(focus.filter(k=>S.Mentors.isDiscovered(k))),location=S.WorldState.locationId(),steps=[];
 let current=S.GameModal.prepareConversation(person,{text:N.conversationOpening(person)},false,location);
 // Reuse actual renderer; observe offered action IDs and text rather than
 // accessing hidden NPC personalities or undiscovered mentors.
 const render=(input,continuing)=>{const root=context.document.createElement('div');let decorated=input,available=[];const d=S.ConversationProviders.decorateResult,add=S.GameModal.addConversationAction;
  try{S.ConversationProviders.decorateResult=function(...a){decorated=d.apply(this,a);return decorated;};S.GameModal.addConversationAction=function(_a,_p,_r,_c,def){available.push({id:def.actionId,label:def.directLabel||S.t(def.labelKey,def.variables||{})});return add.apply(this,arguments);};S.GameModal.renderConversationContent(root,person,input,continuing,location,()=>{});}finally{S.ConversationProviders.decorateResult=d;S.GameModal.addConversationAction=add;}
  return {result:decorated,available,text:clean(root.children.find(x=>x.className==='conversation-opening')?.textContent)};};
 let view=render(current,false);const opening=view.text,used=new Set();let refused=false;
 for(let i=0;i<5&&alive();i++){const ids=view.available.map(a=>a.id),r=view.result;let chosen=null;
  if(r?.mode==='mentorPitch')chosen=ids.find(x=>x.startsWith('mentor:pitch:')&&x.endsWith(wanted.length&&!wanted.includes(r.skillId)?':cancel':':learn'));
  else if(r?.mode==='mentorOffer')chosen=(!wanted.length||wanted.includes(r.skillId))&&S.Economy.tokens()>=Number(r.cost||0)+8?ids.find(x=>x.startsWith('mentor:take:')):ids.find(x=>x.startsWith('mentor:decline:'));
  else if(r?.followUp)chosen=ids.find(x=>x.startsWith('abandon:'));
  else if(r?.npcInitiative)chosen=ids.find(x=>/^(npc:).*(refuse|decline|calm|leave)/.test(x))||ids.find(x=>/^(npc:).*accept/.test(x));
  else if(r?._npcPrivate245?.phase==='request')chosen=ids.find(x=>x.startsWith('private245:listen:'));
  else if(!r?.mode){if(mentor||focus.some(k=>(!wanted.length||wanted.includes(k))&&S.Mentors.knownName(k)&&S.Mentors.knownName(k)===name(person)))chosen=ids.find(x=>x==='mentor:request'&&!used.has(x));
   if(!chosen)chosen=(mentor?['name','wellbeing','smallTalk','work:workTalk','bio254:listen','social:friendlyGesture']:['name','wellbeing','work:workTalk','smallTalk','bio254:listen','social:friendlyGesture','work']).find(x=>ids.includes(x)&&!used.has(x));}
  if(!chosen||chosen==='leave')break;used.add(chosen);const next=S.GameModal.dispatchConversationAction(person,chosen,view.result);if(next?.launchLiving246||next?.launchIntimacy){steps.push({action:chosen,unhandledLaunch:true});stopped={reason:'unmapped conversation scene',person:name(person),action:chosen,clock:clock()};break;}view=render(next,true);steps.push({action:chosen,text:view.text,mode:next?.mode||null,cost:next?.cost??null,outcome:next?.memoryOutcome||null,availableBefore:ids});if(next?.endConversation)break;if(chosen.startsWith('abandon:')||next?.memoryOutcome==='negative'||chosen.startsWith('mentor:decline:')){refused=true;break;}if(used.size>=4&&!next?.followUp&&!next?.mode&&!next?.npcInitiative)break;}
 const interception=S.ConversationProviders.beforeLeave(person,{conversationResult:view.result,playerLocation:location});if(interception){view=render(interception,true);steps.push({action:'leaveInterception',text:view.text});}
 N.finishConversation(person);drain();paymentScope=prevScope;const after=rel(person),newXp=levels(),found=focus.filter(k=>!seenMentors.has(k)&&S.Mentors.isDiscovered(k));
 for(const l of steps.filter(x=>x.action.startsWith('mentor:take:'))){const skill=l.action.split(':')[2];const prev=oldXp[skill],next=newXp[skill];if(prev&&next&&(next.level>prev.level||next.xp>prev.xp))report.mentorLessons.push({clock:clock(),person:name(person),action:l.action,skill,text:l.text,skillsBefore:oldXp,skillsAfter:newXp});}
 report.conversations.push({clock:clock(),personId:person.id,person:name(person),location,role:coworker(person)?'colleague':'other',opening,steps,before,after,cashBefore,cashAfter:S.Economy.tokens(),discoveredMentors:found});talked.set(person.id,(talked.get(person.id)||0)+1);contacts.set(person.id,{refused,positive:steps.some(x=>x.outcome==='positive'),lastDay:S.WorldState.currentDay(),romanceOffered:steps.some(x=>x.availableBefore?.includes('social:flirt'))});return true;}
function socialize(day){if(stopped||!alive()||P.fatigue()>70||P.hunger()>65||P.thirst()>60||career().grade<0)return;for(const dest of [...new Set([S.WorldState.locationId(),1,9,10])]){if(min()>19*60||!go(dest))break;const people=S.World.presentPeople().filter(p=>coworker(p)&&p.alive&&Number(p.age)>=18&&N.conversationAvailability(p).available&&day-(contacts.get(p.id)?.lastDay??-100)>=(contacts.get(p.id)?.refused?5:2));people.sort((a,b)=>Number((b.playerRelation?.affinity||0)>=10)-Number((a.playerRelation?.affinity||0)>=10)||(b.playerRelation?.familiarity||0)-(a.playerRelation?.familiarity||0)||(contacts.get(a.id)?.lastDay??-100)-(contacts.get(b.id)?.lastDay??-100));if(people.length)return conversation(people[0]);}block('noAvailableCoworker');}
// A career plan uses the published next-grade requirements, not hidden NPC assignments.
// A book can only be bought if present on the real shelves, and a lesson only
// after a discovery and a normal conversation. Don't spend money on irrelevant books.
const lastStudyContact=new Map();let librarySeen=null;
function study(day,{restDay=false,second=false}={}){
 if(stopped||!alive()||career().grade<0||P.fatigue()>65||P.hunger()>55||P.thirst()>55||min()>18*60)return false;
 const grade=career().grade,bill=H.ensure().billing||{},reserve=Math.max(6,Number(bill.arrears||0)+4,Number(bill.rate||0)+1)+S.EconomicPressure.totalDebt();
 const physical=['combat','endurance'].filter(k=>C.skillValue(k)<Math.min(4,C.skillCap(k))).sort((a,b)=>(L.thresholdForLevel(C.skillValue(a))-L.experience(a))-(L.thresholdForLevel(C.skillValue(b))-L.experience(b)));
 const theory=[...(grade>=2?['navigation']:[]),'survival','composure'].filter(k=>C.skillValue(k)<Math.min(4,C.skillCap(k)));
 const theoryFirst=!second&&(day%2===0||!S.Careers.hasPerk('trainingFree')||!physical.length);
 report.studyPlans.push({clock:clock(),grade,theory,physical,reserve,restDay,second});
 const studyBook=()=>{
  let id=L.ownedBookIds().filter(id=>theory.includes(L.BOOKS[id].skill)&&!L.bookProgress(id).complete).sort((a,b)=>theory.indexOf(L.BOOKS[a].skill)-theory.indexOf(L.BOOKS[b].skill))[0];
  if(!id&&theory.length&&S.Economy.tokens()>=reserve+5){
   // Reuse a remembered view of the shelves until the next promotion, rather than commuting daily to an empty shelf.
   if(!librarySeen||librarySeen.grade!==grade||day-librarySeen.day>=7){if(!go(11,'CouncilLibrary'))return false;librarySeen={day,grade,ids:L.availableBookIds().slice()};}
   id=librarySeen.ids.filter(id=>theory.includes(L.BOOKS[id].skill)&&!L.ownsBook(id)&&S.Economy.tokens()>=reserve+L.BOOKS[id].price).sort((a,b)=>theory.indexOf(L.BOOKS[a].skill)-theory.indexOf(L.BOOKS[b].skill)||L.BOOKS[a].level-L.BOOKS[b].level)[0];
   if(id){if(!go(11,'CouncilLibrary'))return false;const b=L.BOOKS[id];if(L.availableBookIds().includes(id)&&S.Economy.tokens()>=reserve+b.price){action('buyBook',()=>L.buyBook(id),{id,title:L.bookName(b),skill:b.skill,price:b.price});if(L.ownsBook(id))report.books.push({clock:clock(),action:'buy',id,title:L.bookName(b),skill:b.skill,price:b.price,restricted:S.Learning.perkBookIds().includes(id),publicStock:S.Learning.libraryStock().includes(id)});}}
  }
  if(!id||!L.ownsBook(id)||!home())return false;eatDrink();const options=L.bookReadingOptions(id).filter(m=>m<=(restDay?300:120)&&min()+m<=21*60);
  const mins=options.at(-1);if(!mins||P.fatigue()>65||P.hunger()>65||P.thirst()>65)return false;const before=L.bookProgress(id).minutesRead;
  action('readBook',()=>L.readOwnedBook(id,mins),{id,skill:L.BOOKS[id].skill,minutes:mins});report.books.push({clock:clock(),action:'read',id,minutes:L.bookProgress(id).minutesRead-before,progress:L.bookProgress(id).minutesRead});return L.bookProgress(id).minutesRead>before;
 };
 const seekMentor=()=>{
  if(!theory.length||min()>18*60||P.fatigue()>58)return false;
  const wanted=[...theory,...physical],known=wanted.map(k=>S.Mentors.knownName(k)).filter(Boolean);
  // Public professional circles, not the hidden mentor registry. Talk to visible adults only.
  const venues={composure:[1,11,10],survival:[1,2],navigation:[1,2]};
  const route=venues[wanted[0]]||[3,9,11],dest=route[Math.floor(day/5)%route.length];
  if(!go(dest))return false;
  const visible=S.World.presentPeople().filter(p=>p.alive&&Number(p.age)>=18&&N.conversationAvailability(p).available);
  const eligible=visible.filter(p=>!contacts.get(p.id)?.refused||day-contacts.get(p.id).lastDay>=5);
  const knownTarget=eligible.find(p=>known.includes(name(p))&&lastStudyContact.get(p.id)!==day);
  const sameCircle=eligible.filter(p=>lastStudyContact.get(p.id)!==day&&(day-(contacts.get(p.id)?.lastDay??-100)>=2));
  // Favour already friendly contacts, otherwise make new acquaintances. No knowledge of mentor identity before disclosure.
  sameCircle.sort((a,b)=>Number(N.isFriendlyRelation(b))-Number(N.isFriendlyRelation(a))||Number((b.playerRelation?.affinity||0)>=15)-Number((a.playerRelation?.affinity||0)>=15)||(contacts.get(a.id)?.lastDay??-100)-(contacts.get(b.id)?.lastDay??-100));
  const target=knownTarget||sameCircle[0];if(!target){block('mentorSearchNoContact',dest);return false;}
  report.mentorSearches.push({clock:clock(),desired:wanted,destination:dest,person:name(target),known:!!knownTarget});lastStudyContact.set(target.id,day);return conversation(target,{mentor:true,wanted});
 };
 if(theoryFirst&&studyBook())return true;
 const trainingSkill=physical[0];
 if(trainingSkill&&min()<17*60&&P.fatigue()<52&&P.health()>=75&&(L.trainingFee()===0||S.Economy.tokens()>=reserve+L.trainingFee())){
  if(!go(1,'BarracksTrainingRoom'))return false;eatDrink();const risk=S.Survival.activityRiskAssessment(L.TRAINING_MINUTES,L.trainingActivityOptions(trainingSkill));
  if(!risk.reasons.length&&L.ensure().daily.trainingSessions<L.TRAINING_DAILY_LIMIT){const before=levels()[trainingSkill],cash=S.Economy.tokens(),fee=L.trainingFee(),t=now(),sessions=L.ensure().daily.trainingSessions;action('physicalTraining',()=>L.requestTraining(trainingSkill,()=>S.Navigation.refresh('BarracksTrainingRoom')),{skill:trainingSkill,fee:L.trainingFee(),minutes:L.TRAINING_MINUTES});report.trainingSessions.push({clock:clock(),skill:trainingSkill,before,after:levels()[trainingSkill],cost:cash-S.Economy.tokens(),fee,minutes:now()-t,completed:L.ensure().daily.trainingSessions>sessions,avoided:fee===0&&L.ensure().daily.trainingSessions>sessions?L.TRAINING_FEE:0});return true;}block('physicalTrainingRisk',risk.reasons);
 }
 if(!theoryFirst&&theory.length&&studyBook())return true;
 if(theory.length&&(!second||restDay)&&seekMentor())return true;
 return false;
}

try{
 selectAuditLanguage(S,context,'fr');
 // The first pilot starts at the medical/admission boundary, not a fictional
 // 24-token salary. The actual admission action supplies occupation gear.
 State.variables=baseVariables(S,{rngState:{version:1,seed,counters:{},persistent:{}},bastionName:'Fer-Creux',location:'quarantine',locationId:1,bastionMapSeen:false,bastionStatus:'newArrival',inventoryUnlocked:false});State.passage='AdmissionCorridor';
 const ch=C.ensureCharacter();ch.name='Davor';ch.age=29;ch.sex='male';ch.musculature='average';if(!C.selectOccupation('guard'))throw Error('Former occupation refused');C.selectBackground('anotherBastion');if(!C.toggleTrait('tough')?.ok)throw Error('Trait refused');
 const allocation=['composure','survival','composure','survival','combat'];let k=0;while(C.skillPointsRemaining()>0&&k<100){const id=allocation[k++%allocation.length];if(C.skillValue(id)<C.skillCap(id))C.addSkillPoint(id);}if(C.skillPointsRemaining()!==0)throw Error('Unspent skill points');ch.medicalCleared=true;ch.interrogationComplete=true;ch.creationComplete=true;
 S.Admission.prepare();S.WorldState.setMapSeen(true);S.World.arrive(3);State.passage='BastionInfirmaryArrival';S.NPC.ensurePopulation();H.assign('shared');/* Headless passage transition mirrors the Open map link in InfirmaryAssignmentComplete. */S.WorldState.set('infirmaryStage','finished');context.Engine.play('BastionFirstEntry');S.World.ensure();L.initializeLibraryStock();for(const id of S.Admission.occupationItems().guard)if(S.Inventory.canEquip(id,{silent:true}))S.Inventory.equip(id);drain();
 paymentScope='dailyLife';report.profile={name:ch.name,age:ch.age,sex:ch.sex,occupation:ch.occupation,background:ch.background,traits:[...ch.traits],allocations:clone(ch.skillAllocations),skillPoints:C.skillPointsRemaining(),start:snapshot(),inventory:clone(S.Economy.inventory()),equipment:clone(P.get('equipment',{})),hooks:S.WorldTimeHooks.list().map(x=>x.id),prologue:'Post-medical fixture; actual admission grants and housing choice, prologue dialogues excluded.'};
 const seenDays=new Set();let loops=0;
 while(alive()&&!stopped&&S.WorldState.currentDay()<=days&&loops++<days*4){const day=S.WorldState.currentDay(),startMin=now();if(seenDays.has(day)){sleep(8);if(now()===startMin)throw Error('No time progression');continue;}seenDays.add(day);console.log('DAY',day,'start',clock(),S.Economy.tokens(),P.health(),P.fatigue(),career().grade);const initial=snapshot();const restDay=day%7===0;
  eatDrink(45,28);if(min()<6*60)waitUntil(6*60);if(stopped||!alive())break;if(P.hunger()>18)meal(18);eatDrink();if(S.Economy.supply('waterFlasks')<2||S.Economy.supply('foodRations')<1)refill(2,restockFoodTarget());care();eatDrink();payGeneralDebt();if(restDay&&min()<13*60&&S.Survival.medicalDebt().amount===0){study(day,{restDay:true});eatDrink();}let worked=false;
  if(strategy==='career'&&!restDay&&day>1&&career().grade>=0&&S.Careers.hasPerk('trainingFree')&&min()<9*60&&P.fatigue()<22&&['combat','endurance'].some(k=>C.skillValue(k)<4&&L.thresholdForLevel(C.skillValue(k))-L.experience(k)<=20)){study(day,{second:true});eatDrink();}
  if(!restDay&&alive()&&!stopped){if(P.fatigue()>38){home();eatDrink();if(atHome())action('preShiftNap',()=>H.rest(2));}eatDrink();worked=work();}
  if(!worked&&!restDay&&alive()&&!stopped&&career().grade>=0&&min()<13*60&&P.fatigue()<55){if(P.hunger()>28)meal();eatDrink();if(P.fatigue()>38&&home())action('recoveryNap',()=>H.rest(2));eatDrink();worked=work();}
  if(!alive()||stopped)break;if(worked&&day%3===0)guardIncident();if(P.hunger()>18)meal(18);eatDrink();if(S.Economy.supply('waterFlasks')<1&&min()<M.CLOSE_MINUTE-75)refill(2,1);if(S.Survival.medicalDebt().amount>0)payDebt();payGeneralDebt();if(H.ensure().billing?.arrears>0&&S.Economy.tokens()>=H.ensure().billing.arrears+4&&home())action('payRentArrears',()=>H.payArrears());if(S.Economy.tokens()<=5&&min()<17*60)emergencyJob();eatDrink();if(min()<18*60&&S.Survival.medicalDebt().amount===0){study(day,{restDay});eatDrink();if(min()<16*60&&P.fatigue()<53&&S.Careers.hasPerk('trainingFree')){study(day,{restDay,second:true});eatDrink();}if(min()<14*60&&P.fatigue()<42&&S.Careers.hasPerk('trainingFree'))study(day,{restDay,second:true});}if(worked){if(day%3===0)guardIncident();if(S.Economy.supply('foodRations')>=3&&!S.Inventory.canAdd(2))makeSpace(2);}if(min()<18*60&&P.fatigue()<65&&day%2===0)socialize(day);shareWithCoworker(day);joinTable(day);if(!alive()||stopped)break;
  if(P.fatigue()>76&&min()<17*60&&home()){eatDrink();action('afternoonNap',()=>H.rest(2));}if(min()>=16*60&&min()<17*60&&P.hunger()>25&&P.fatigue()<65)waitUntil(17*60);if(P.hunger()>18)meal(18);eatDrink();const waterTarget=2;if(min()<M.CLOSE_MINUTE-75&&(S.Economy.supply('waterFlasks')<waterTarget||S.Economy.supply('foodRations')<1))refill(waterTarget,restockFoodTarget());home();homeEvent();eatDrink(25,20);if(P.fatigue()<48&&min()<22*60&&!stopped&&alive())waitUntil(22*60);if(!atHome())home();eatDrink(25,20);sleep(8);if(!alive()||stopped)break;const end=snapshot();const quotes=[];for(const track of ['living','bedding','door','heating','rainwater','filtration','storage','kitchen']){const id=H.projectIdFor(track),def=H.projectDefinition(id);if(!def||!H.projectRequirementsMet(def))continue;let cost=0,available=true;const materials=[];for(const [mat,count] of Object.entries(def.materials)){const missing=Math.max(0,count-H.materialCount(mat));const options=H.MATERIALS[mat]?.sources?.filter(x=>x==='market'||x==='workshops')||[];const prices=options.map(source=>({source,price:H.materialPrice(mat,source)})).filter(x=>Number.isFinite(x.price)).sort((a,b)=>a.price-b.price);if(!prices.length&&missing){available=false;continue;}const best=prices[0];cost+=missing*(best?.price||0);materials.push({mat,missing,source:best?.source,price:best?.price});}if(available)quotes.push({id,cost,hours:def.hours,materials,canAfford:end.tokens>=cost,canAffordWithReserve:end.tokens>=cost+end.rent+8});}report.housingQuotes.push({day,clock:end.clock,cash:end.tokens,rent:end.rent,quotes});report.days.push({day,initial,end,worked,restDay});console.log('DAY',day,'end',clock(),end.tokens,end.health,end.fatigue,end.grade,end.shifts);fs.writeFileSync(out,JSON.stringify({...report,final:end,partial:true},null,2));if(now()<=startMin)throw Error('No time progression in day '+day);
 }
}catch(e){report.errors.push(String(e.stack||e));console.error(e.stack||e);}
try{report.final=snapshot();}catch(e){report.errors.push('snapshot: '+String(e.stack||e));}
report.stopped=stopped;report.hookErrors=S.WorldTimeHooks.peekErrors();report.elapsedSeconds=Math.round((performance.now()-started)/100)/10;report.contextualPending=S.ContextEvents.ensure().pendingEvent?.eventId??null;report.contextualActive=S.ContextEvents.ensure().activeEvent?.eventId??null;
delete report.partial;fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify({profile:report.profile?.name,days:report.days.length,final:report.final,shifts:report.shifts.length,promotions:report.promotions,conversations:report.conversations.length,books:report.books,mentorLessons:report.mentorLessons.length,blocks:report.blocks,events:report.events.length,warnings:report.warnings.length,errors:report.errors,hookErrors:report.hookErrors,stopped:report.stopped,seconds:report.elapsedSeconds},null,2));
